const Joi = require('joi');

const orderValidation = {
  create: Joi.object({
    userId: Joi.string().uuid().required(),
    items: Joi.array()
      .items(
        Joi.object({
          productId: Joi.string().uuid().required(),
          quantity: Joi.number().integer().min(1).required(),
          price: Joi.number().min(0).required(),
        })
      )
      .min(1)
      .required(),
    shippingAddress: Joi.object({
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      zipCode: Joi.string().required(),
      country: Joi.string().required(),
    }).required(),
    paymentMethod: Joi.string().valid('credit_card', 'debit_card', 'paypal', 'cash').required(),
    notes: Joi.string().optional(),
  }),

  update: Joi.object({
    status: Joi.string().valid('pending', 'processing', 'completed', 'cancelled', 'failed').optional(),
    notes: Joi.string().optional(),
  }),
};

module.exports = { orderValidation };
