const { Order } = require('../models/Order');
const { NotFoundError, ValidationError } = require('@microservices/error-handler');
const { orderValidation } = require('../validators/orderValidator');
const { rabbitmqClient } = require('../messaging/rabbitmq');

class OrderController {
  async getAll(req, res, next) {
    try {
      const { page = 1, limit = 10, userId, status } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const where = {};
      if (userId) {
        where.userId = userId;
      }
      if (status) {
        where.status = status;
      }

      const { count, rows } = await Order.findAndCountAll({
        where,
        limit: Number(limit),
        offset,
        order: [['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: {
          orders: rows,
          pagination: {
            total: count,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(count / Number(limit)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id);

      if (!order) {
        throw new NotFoundError('Order not found');
      }

      res.json({
        success: true,
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const { error, value } = orderValidation.create.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const totalAmount = value.items.reduce((sum, item) => {
        return sum + item.price * item.quantity;
      }, 0);

      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      const order = await Order.create({
        ...value,
        orderNumber,
        totalAmount,
      });

      await rabbitmqClient.publishMessage('order.created', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        userId: order.userId,
        totalAmount: order.totalAmount,
        items: order.items,
        timestamp: new Date().toISOString(),
      });

      res.status(201).json({
        success: true,
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = orderValidation.update.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const order = await Order.findByPk(id);
      if (!order) {
        throw new NotFoundError('Order not found');
      }

      const oldStatus = order.status;
      await order.update(value);

      if (value.status && value.status !== oldStatus) {
        await rabbitmqClient.publishMessage('order.status_changed', {
          orderId: order.id,
          orderNumber: order.orderNumber,
          oldStatus,
          newStatus: value.status,
          timestamp: new Date().toISOString(),
        });
      }

      res.json({
        success: true,
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id);

      if (!order) {
        throw new NotFoundError('Order not found');
      }

      await order.update({ status: 'cancelled' });

      await rabbitmqClient.publishMessage('order.cancelled', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        timestamp: new Date().toISOString(),
      });

      res.json({
        success: true,
        data: { message: 'Order cancelled successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = { OrderController };
