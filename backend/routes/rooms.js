const express = require('express');
const { createRoom, joinRoom, getRoom, getUserRooms, getRoomCode } = require('../controllers/roomController');
const auth = require('../middleware/auth');
const prisma = require('../utils/prisma');

const router = express.Router();

// Create a new room (requires authentication)
router.post('/create', auth, createRoom);

// Join a room (REST, not socket)
router.post('/join', joinRoom);

router.get('/user/rooms', auth, getUserRooms);

// Get room information (public)
router.get('/:roomId', getRoom);

// Get room code (public)
router.get('/:roomId/code', getRoomCode);

module.exports = router; 