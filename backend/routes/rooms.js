const express = require('express');
const { createRoom, joinRoom, getRoom } = require('../controllers/roomController');
const { verifyToken } = require('../middleware/auth');
const prisma = require('../utils/prisma');

const router = express.Router();

// Create a new room (requires authentication)
router.post('/create', verifyToken, createRoom);

// Join a room (REST, not socket)
router.post('/join', joinRoom);

// Get room information (public)
router.get('/:roomId', getRoom);

module.exports = router; 