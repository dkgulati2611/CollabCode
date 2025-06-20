const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const connectDB = require('./utils/db');
const authRouter = require('./routes/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());
app.use('/api', authRouter);

connectDB().then(() => console.log('MongoDB connected')).catch(err => console.error('MongoDB connection error:', err));

let roomCodes = {};

io.on('connection', (socket) => {
  let currentRoom = null;

  socket.on('joinRoom', (roomId) => {
    if (currentRoom) {
      socket.leave(currentRoom);
    }
    currentRoom = roomId;
    socket.join(roomId);
    if (!roomCodes[roomId]) roomCodes[roomId] = '';
    socket.emit('codeUpdate', roomCodes[roomId]);
  });

  socket.on('codeChange', (newCode) => {
    if (!currentRoom) return;
    roomCodes[currentRoom] = newCode;
    socket.to(currentRoom).emit('codeUpdate', newCode);
  });

  socket.on('runCode', async ({ code, language }) => {
    if (!currentRoom) return;
    console.log('Received runCode:', { language, code: code.slice(0, 30), room: currentRoom });
    try {
      const langMap = {
        javascript: { language: 'javascript', version: '18.15.0' },
        python: { language: 'python3', version: '3.10.0' },
        cpp: { language: 'cpp', version: '10.2.0' },
      };
      const { language: pistonLang, version } = langMap[language] || langMap.javascript;
      const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
        language: pistonLang,
        version,
        files: [{ name: 'main', content: code }],
      });
      console.log('Piston response:', response.data);
      const result = response.data.run?.output || response.data.output || response.data.message || 'No output.';
      io.to(currentRoom).emit('runResult', result);
    } catch (err) {
      console.error('Error running code:', err.response?.data || err.message);
      io.to(currentRoom).emit('runResult', 'Error running code: ' + (err.response?.data?.message || err.message));
    }
  });

  socket.on('disconnect', () => {
    // Optionally handle user leaving room
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
}); 