const amqp = require('amqplib');
const { config } = require('../config');

class RabbitMQClient {
  constructor() {
    this.connection = null;
    this.channel = null;
  }

  async connect() {
    try {
      this.connection = await amqp.connect(config.rabbitmq.url);
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange(config.rabbitmq.exchange, 'topic', {
        durable: true,
      });

      await this.channel.assertQueue(config.rabbitmq.queue, {
        durable: true,
      });

      await this.channel.bindQueue(
        config.rabbitmq.queue,
        config.rabbitmq.exchange,
        'order.*'
      );

      console.log('RabbitMQ connected successfully');

      this.connection.on('error', (err) => {
        console.error('RabbitMQ connection error:', err);
      });

      this.connection.on('close', () => {
        console.log('RabbitMQ connection closed');
      });
    } catch (error) {
      console.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  async publishMessage(routingKey, message) {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not initialized');
    }

    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      this.channel.publish(
        config.rabbitmq.exchange,
        routingKey,
        messageBuffer,
        {
          persistent: true,
          contentType: 'application/json',
        }
      );
      console.log(`Message published to ${routingKey}:`, message);
    } catch (error) {
      console.error('Failed to publish message:', error);
      throw error;
    }
  }

  async consumeMessages(callback) {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not initialized');
    }

    try {
      await this.channel.consume(
        config.rabbitmq.queue,
        async (msg) => {
          if (msg) {
            try {
              const content = JSON.parse(msg.content.toString());
              console.log('Received message:', content);
              await callback(content);
              this.channel.ack(msg);
            } catch (error) {
              console.error('Error processing message:', error);
              this.channel.nack(msg, false, false);
            }
          }
        },
        {
          noAck: false,
        }
      );
      console.log('Started consuming messages from queue');
    } catch (error) {
      console.error('Failed to consume messages:', error);
      throw error;
    }
  }

  async close() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      console.log('RabbitMQ connection closed');
    } catch (error) {
      console.error('Error closing RabbitMQ connection:', error);
    }
  }
}

const rabbitmqClient = new RabbitMQClient();

module.exports = { rabbitmqClient };
