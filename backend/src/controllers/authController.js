const AuthService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');

class AuthController {
  static async signup(req, res, next) {
    try {
      const result = await AuthService.signup(req.body);
      ApiResponse.created(res, result, 'User registered successfully');
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const result = await AuthService.login(req.body);
      ApiResponse.success(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const user = await AuthService.getProfile(req.user.id);
      ApiResponse.success(res, { user });
    } catch (error) {
      next(error);
    }
  }

  static async getAllUsers(req, res, next) {
    try {
      const { User } = require('../models');
      const users = await User.findAll({
        attributes: ['id', 'name', 'email', 'avatar_color']
      });
      ApiResponse.success(res, { users });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;