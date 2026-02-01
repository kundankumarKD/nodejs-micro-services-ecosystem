const { User } = require('../models/User');
const { NotFoundError, ValidationError } = require('@microservices/error-handler');
const { userValidation } = require('../validators/userValidator');
const { Op } = require('sequelize');

class UserController {
  async getAll(req, res, next) {
    try {
      const { error, value } = userValidation.query.validate(req.query);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const { page = 1, limit = 10, search } = value;
      const offset = (page - 1) * limit;

      const where = {};
      if (search) {
        where[Op.or] = [
          { email: { [Op.iLike]: `%${search}%` } },
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where,
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: {
          users: rows,
          pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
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
      const user = await User.findByPk(id);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const { error, value } = userValidation.create.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const existingUser = await User.findOne({ where: { email: value.email } });
      if (existingUser) {
        throw new ValidationError('Email already exists');
      }

      const user = await User.create(value);

      res.status(201).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = userValidation.update.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const user = await User.findByPk(id);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      await user.update(value);

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      await user.destroy();

      res.json({
        success: true,
        data: { message: 'User deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = { UserController };
