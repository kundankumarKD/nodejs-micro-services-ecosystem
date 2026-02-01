const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { ValidationError, UnauthorizedError } = require('@microservices/error-handler');
const { authValidation } = require('../validators/authValidator');
const { config } = require('../config');

class AuthController {
  async register(req, res, next) {
    try {
      const { error, value } = authValidation.register.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const existingUser = await User.findOne({ where: { email: value.email } });
      if (existingUser) {
        throw new ValidationError('Email already exists');
      }

      const user = await User.create(value);

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      res.status(201).json({
        success: true,
        data: {
          user,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { error, value } = authValidation.login.validate(req.body);
      if (error) {
        throw new ValidationError(error.details[0].message);
      }

      const user = await User.findOne({ where: { email: value.email } });
      if (!user) {
        throw new UnauthorizedError('Invalid credentials');
      }

      const isPasswordValid = await user.comparePassword(value.password);
      if (!isPasswordValid) {
        throw new UnauthorizedError('Invalid credentials');
      }

      if (!user.isActive) {
        throw new UnauthorizedError('Account is inactive');
      }

      await user.update({ lastLogin: new Date() });

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      res.json({
        success: true,
        data: {
          user,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getMe(req, res, next) {
    try {
      const user = await User.findByPk(req.user.id);
      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = { AuthController };
