const { Router } = require('express');
const { AuthController } = require('../controllers/authController');

const router = Router();
const authController = new AuthController();

router.post('/register', (req, res, next) => authController.register(req, res, next));
router.post('/login', (req, res, next) => authController.login(req, res, next));
router.get('/me', (req, res, next) => authController.getMe(req, res, next));

module.exports = router;
