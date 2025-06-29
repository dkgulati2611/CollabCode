const express = require('express');
const { signup, signin, logout, refresh } = require('../controllers/authController');

const router = express.Router();

router.post('/signup', signup);
router.post('/signin', signin);
router.post('/logout', logout);
router.post('/refresh', refresh);

module.exports = router; 