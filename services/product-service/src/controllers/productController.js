const { Product } = require('../models/Product');
const { NotFoundError, ValidationError } = require('@microservices/error-handler');
const { productValidation } = require('../validators/productValidator');
const { redisCache } = require('../cache/redis');
const { Op } = require('sequelize');

class ProductController {
  async getAll(req, res, next) {
    try {
      const { page = 1, limit = 10, search, category } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const cacheKey = `products:${page}:${limit}:${search || ''}:${category || ''}`;
      const cachedData = await redisCache.get(cacheKey);

      if (cachedData) {
        return res.json({
          success: true,
          data: cachedData,
          cached: true,
        });
      }

      const where = {};
      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }
      if (category) {
        where.category = category;
      }

      const { count, rows } = await Product.findAndCountAll({
        where,
        limit: Number(limit),
        offset,
        order: [['createdAt', 'DESC']],
      });

      const responseData = {
        products: rows,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      };

      await redisCache.set(cacheKey, responseData, 300);

      res.json({
        success: true,
        data: responseData,
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const cacheKey = `product:${id}`;
      
      const cachedProduct = await redisCache.get(cacheKey);
      if (cachedProduct) {
        return res.json({
          success: true,
          data: { product: cachedProduct },
          cached: true,
        });
      }

      const product = await Product.findByPk(id);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      await redisCache.set(cacheKey, product);

      res.json({
        success: true,
        data: { product },
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const { error, value } = productValidation.create.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const existingProduct = await Product.findOne({ where: { sku: value.sku } });
      if (existingProduct) {
        throw new ValidationError('SKU already exists');
      }

      const product = await Product.create(value);

      await redisCache.delPattern('products:*');

      res.status(201).json({
        success: true,
        data: { product },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = productValidation.update.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const product = await Product.findByPk(id);
      if (!product) {
        throw new NotFoundError('Product not found');
      }

      await product.update(value);

      await redisCache.del(`product:${id}`);
      await redisCache.delPattern('products:*');

      res.json({
        success: true,
        data: { product },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id);

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      await product.destroy();

      await redisCache.del(`product:${id}`);
      await redisCache.delPattern('products:*');

      res.json({
        success: true,
        data: { message: 'Product deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = { ProductController };
