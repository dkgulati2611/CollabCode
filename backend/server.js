const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const prisma = require('./utils/prisma');
const authRouter = require('./routes/auth');
const roomRouter = require('./routes/rooms');
const bcrypt = require('bcrypt');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Track room members
const roomMembers = new Map(); // roomId -> Set of user identifiers

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/rooms', roomRouter);

io.on('connection', (socket) => {
  let currentRoom = null;
  let currentUser = null;

  // Handle joining a room
  socket.on('joinRoom', async (roomId, userIdentifier = null) => {
    try {
      // Leave previous room if any
      if (currentRoom) {
        socket.leave(currentRoom);
        // Remove from previous room's members
        if (roomMembers.has(currentRoom)) {
          roomMembers.get(currentRoom).delete(currentUser || socket.id);
          if (roomMembers.get(currentRoom).size === 0) {
            roomMembers.delete(currentRoom);
          } else {
            // Emit updated members list to remaining users
            io.to(currentRoom).emit('roomMembersUpdate', Array.from(roomMembers.get(currentRoom)));
          }
        }
      }

      // Join the new room
      socket.join(roomId);
      currentRoom = roomId;
      currentUser = userIdentifier || socket.id;

      // Add to room members
      if (!roomMembers.has(roomId)) {
        roomMembers.set(roomId, new Set());
      }
      roomMembers.get(roomId).add(currentUser);

      // Emit updated members list to all users in the room
      io.to(roomId).emit('roomMembersUpdate', Array.from(roomMembers.get(roomId)));

      // Load existing code, language, and output from database
      const room = await prisma.room.findUnique({
        where: { roomId: roomId },
        select: { code: true, language: true, output: true, files: true, currentFile: true }
      });

      if (room) {
        // Check if room has the new files structure
        if (room.files && Array.isArray(room.files) && room.files.length > 0) {
          // Send existing files and current file to the joining user
          socket.emit('codeUpdate', { 
            files: room.files, 
            currentFile: room.currentFile || room.files[0].name 
          });
        } else {
          // Legacy support for single file
          if (room.code) {
            socket.emit('codeUpdate', { 
              files: [{ 
                name: 'main.js', 
                content: room.code, 
                language: room.language || 'javascript',
                isMain: true 
              }], 
              currentFile: 'main.js' 
            });
          }
        }
        if (room.language) {
          socket.emit('languageUpdate', room.language);
        }
        if (room.output) {
          socket.emit('outputUpdate', room.output);
        }
      }

      console.log(`User ${currentUser} joined room: ${roomId}`);
    } catch (error) {
      console.error('Error joining room:', error);
    }
  });

  socket.on('codeChange', async (data) => {
    if (!currentRoom) return;
    
    try {
      // Ensure data is valid
      const safeFiles = data && Array.isArray(data.files) ? data.files : [];
      const safeCurrentFile = data?.currentFile || 'main.js';
      
      // Update files in database
      await prisma.room.update({ 
        where: { roomId: currentRoom }, 
        data: { 
          files: safeFiles,
          currentFile: safeCurrentFile,
          // Keep legacy fields for backward compatibility
          code: safeFiles.length > 0 ? safeFiles[0].content : '',
          language: safeFiles.length > 0 ? safeFiles[0].language : 'javascript'
        } 
      });
      
      // Broadcast to other users in the room
      socket.to(currentRoom).emit('codeUpdate', { files: safeFiles, currentFile: safeCurrentFile });
    } catch (error) {
      console.error('Error saving code:', error);
    }
  });

  socket.on('languageChange', async (newLanguage) => {
    if (!currentRoom) return;
    
    try {
      // Update language in database
      await prisma.room.update({ 
        where: { roomId: currentRoom }, 
        data: { language: newLanguage } 
      });
      
      // Broadcast to other users in the room
      socket.to(currentRoom).emit('languageUpdate', newLanguage);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  });

  socket.on('runCode', async ({ code, language }) => {
    if (!currentRoom) return;
    console.log('Received runCode:', { language, code: code.slice(0, 30), room: currentRoom });
    try {
      const langMap = {
        javascript: { language: 'javascript', version: '18.15.0' },
        python: { language: 'python3', version: '3.10.0' },
        cpp: { language: 'cpp', version: '10.2.0' },
        java: { language: 'java', version: '15.0.2' },
        go: { language: 'go', version: '1.16.2' },
        ruby: { language: 'ruby', version: '3.0.0' },
        php: { language: 'php', version: '8.0.0' },
        csharp: { language: 'csharp', version: '10.0' },
        rust: { language: 'rust', version: '1.52.1' },
        swift: { language: 'swift', version: '5.3.3' },
        typescript: { language: 'typescript', version: '4.2.3' },
        kotlin: { language: 'kotlin', version: '1.5.0' },
        scala: { language: 'scala', version: '3.0.0' },
        perl: { language: 'perl', version: '5.32.1' },
        r: { language: 'r', version: '4.0.4' },
      };
      const { language: pistonLang, version } = langMap[language] || langMap.javascript;
      const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
        language: pistonLang,
        version,
        files: [{ name: 'main', content: code }],
      });
      console.log('Piston response:', response.data);
      const result = response.data.run?.output || response.data.output || response.data.message || 'No output.';
      
      // Save output to database
      await prisma.room.update({ 
        where: { roomId: currentRoom }, 
        data: { output: result } 
      });
      
      io.to(currentRoom).emit('runResult', result);
    } catch (err) {
      console.error('Error running code:', err.response?.data || err.message);
      const errorResult = 'Error running code: ' + (err.response?.data?.message || err.message);
      
      // Save error output to database
      await prisma.room.update({ 
        where: { roomId: currentRoom }, 
        data: { output: errorResult } 
      });
      
      io.to(currentRoom).emit('runResult', errorResult);
    }
  });

  socket.on('disconnect', () => {
    if (currentRoom) {
      console.log(`User ${currentUser || socket.id} left room: ${currentRoom}`);
      
      // Remove from room members
      if (roomMembers.has(currentRoom)) {
        roomMembers.get(currentRoom).delete(currentUser || socket.id);
        if (roomMembers.get(currentRoom).size === 0) {
          roomMembers.delete(currentRoom);
        } else {
          // Emit updated members list to remaining users
          io.to(currentRoom).emit('roomMembersUpdate', Array.from(roomMembers.get(currentRoom)));
        }
      }
      
      socket.leave(currentRoom);
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
}); 