const express = require('express');
const { createRoom, getRoom } = require('../controllers/roomController');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// Create a new room (requires authentication)
router.post('/create', verifyToken, createRoom);

// Get room information (public)
router.get('/:roomId', getRoom);

module.exports = router; 