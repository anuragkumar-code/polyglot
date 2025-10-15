const express = require('express');
const router = express.Router();
const controller = require('./controller');
const validate = require('../../shared/middleware/validator');
const validators = require('./validators');
const { authenticateJWT } = require('../../shared/middleware/auth');

router.post('/register', validate(validators.register), controller.register);
router.post('/login', validate(validators.login), controller.login);
router.post('/refresh', authenticateJWT, controller.refreshToken);
router.get('/me', authenticateJWT, controller.getCurrentUser);
router.put('/me', authenticateJWT, validate(validators.updateProfile), controller.updateProfile);

module.exports = router;