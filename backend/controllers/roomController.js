const { join } = require('@prisma/client/runtime/library');
const prisma = require('../utils/prisma');

const createRoom = async (req, res) => {
  try {
    const { roomId, password = '123' } = req.body;
    const userId = req.user.id; // Get user ID from JWT token

    if (!roomId) {
      return res.status(400).json({ error: 'Room ID is required' });
    }

    // Check if room already exists
    const existingRoom = await prisma.room.findUnique({
      where: { roomId }
    });

    if (existingRoom) {
      return res.status(400).json({ error: 'Room already exists' });
    }

    // Create the room
    const room = await prisma.room.create({
      data: {
        roomId,
        password,
        userIds: [userId],
        code: '// Welcome to your collaborative coding room!\n// Start coding here...\n\nconsole.log("Hello, World!");',
        language: 'javascript',
        output: ''
      }
    });

    // Add room to user's roomIds
    await prisma.user.update({
      where: { id: userId },
      data: {
        roomIds: {
          push: roomId
        }
      }
    });

    res.status(201).json({ 
      success: true, 
      room: {
        id: room.id,
        roomId: room.roomId,
        password: room.password
      }
    });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
};

const joinRoom = async (req, res) => {
    try {
        const { roomId, userId, password } = req.body;
        if (!roomId || !userId) {
        return res.status(400).json({ error: 'Room ID and user ID are required' });
        }
        const room = await prisma.room.findUnique({ where: { roomId } });
        if (!room) {
        return res.status(404).json({ error: 'Room not found' });
        }
        
        // Check if this is a temporary user (starts with 'temp_')
        const isTempUser = userId.startsWith('temp_');
        
        if (isTempUser) {
          // For temporary users, require password
          if (!password) {
            return res.status(400).json({ error: 'Password is required for guest users' });
          }
          if (room.password !== password) {
            return res.status(401).json({ error: 'Invalid room password' });
          }
          // Add temporary user to room's userIds
          if (!room.userIds.includes(userId)) {
            await prisma.room.update({
              where: { roomId },
              data: { userIds: { push: userId } }
            });
          }
        } else {
          // For real users, check if they own the room or if password matches
          const user = await prisma.user.findUnique({ where: { id: userId } });
          if (!user) {
            return res.status(404).json({ error: 'User not found' });
          }
          
          // Check if user owns this room (is in the userIds array)
          const isOwner = room.userIds.includes(userId);
          
          if (!isOwner) {
            // User doesn't own the room, require password
            if (!password) {
              return res.status(400).json({ error: 'Password is required to join this room' });
            }
            if (room.password !== password) {
              return res.status(401).json({ error: 'Invalid room password' });
            }
          }
          
          // Add user to room's userIds if not already there
          if (!room.userIds.includes(userId)) {
            await prisma.room.update({
              where: { roomId },
              data: { userIds: { push: userId } }
            });
          }
          
          // Add room to user's roomIds if not already there
          if (!user.roomIds.includes(roomId)) {
            await prisma.user.update({
              where: { id: userId },
              data: { roomIds: { push: roomId } }
            });
          }
        }
        
        return res.json({ success: true });
    } catch (err) {
        console.error('Error joining room:', err);
        return res.status(500).json({ error: 'Failed to join room' });
    }
};

const getRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await prisma.room.findUnique({
      where: { roomId }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json({ 
      success: true, 
      room: {
        id: room.id,
        roomId: room.roomId,
        userIds: room.userIds,
        password: room.password
      }
    });
  } catch (error) {
    console.error('Error getting room:', error);
    res.status(500).json({ error: 'Failed to get room' });
  }
};

const getRoomCode = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await prisma.room.findUnique({
      where: { roomId },
      select: { code: true, language: true, output: true, files: true, currentFile: true }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if room has the new files structure
    if (room.files && room.files.length > 0) {
      res.json({ 
        success: true, 
        files: room.files,
        currentFile: room.currentFile || room.files[0].name,
        output: room.output || ''
      });
    } else {
      // Legacy support for single file
      res.json({ 
        success: true, 
        code: room.code || '',
        language: room.language || 'javascript',
        output: room.output || ''
      });
    }
  } catch (error) {
    console.error('Error getting room code:', error);
    res.status(500).json({ error: 'Failed to get room code' });
  }
};

const saveRoomCode = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { files, currentFile } = req.body;

    const room = await prisma.room.findUnique({
      where: { roomId }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Ensure files is an array
    const safeFiles = Array.isArray(files) ? files : [];
    const safeCurrentFile = currentFile || 'main.js';

    // Update room with new file structure
    await prisma.room.update({
      where: { roomId },
      data: { 
        files: safeFiles,
        currentFile: safeCurrentFile,
        // Keep legacy fields for backward compatibility
        code: safeFiles.length > 0 ? safeFiles[0].content : '',
        language: safeFiles.length > 0 ? safeFiles[0].language : 'javascript'
      }
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error saving room code:', error);
    res.status(500).json({ error: 'Failed to save room code' });
  }
};

const getUserRooms = async (req, res) => {
  try {
    const userId = req.user.id; // Get user ID from JWT token

    // Get user with their roomIds
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { roomIds: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If user has no rooms, return empty array
    if (!user.roomIds || user.roomIds.length === 0) {
      return res.json({ success: true, rooms: [] });
    }

    // Fetch all rooms that the user is part of
    const rooms = await prisma.room.findMany({
      where: {
        roomId: {
          in: user.roomIds
        }
      },
      select: {
        id: true,
        roomId: true,
        userIds: true,
        createdAt: true
      }
    });

    res.json({ 
      success: true, 
      rooms: rooms.map(room => ({
        id: room.id,
        roomId: room.roomId,
        memberCount: room.userIds.length,
        createdAt: room.createdAt
      }))
    });
  } catch (error) {
    console.error('Error getting user rooms:', error);
    res.status(500).json({ error: 'Failed to get user rooms' });
  }
};

module.exports = {
  createRoom,
  joinRoom,
  getRoom,
  getRoomCode,
  saveRoomCode,
  getUserRooms
};