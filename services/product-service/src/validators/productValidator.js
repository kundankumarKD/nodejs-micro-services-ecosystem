const Joi = require('joi');

const productValidation = {
  create: Joi.object({
    name: Joi.string().required(),
    description: Joi.string().optional(),
    price: Joi.number().min(0).required(),
    stock: Joi.number().integer().min(0).required(),
    category: Joi.string().required(),
    sku: Joi.string().required(),
    imageUrl: Joi.string().uri().optional(),
  }),

  update: Joi.object({
    name: Joi.string().optional(),
    description: Joi.string().optional(),
    price: Joi.number().min(0).optional(),
    stock: Joi.number().integer().min(0).optional(),
    category: Joi.string().optional(),
    imageUrl: Joi.string().uri().optional(),
    isActive: Joi.boolean().optional(),
  }),
};

module.exports = { productValidation };
