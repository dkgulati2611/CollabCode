const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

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

let codeContent = '';

io.on('connection', (socket) => {
  // Send current code to new client
  socket.emit('codeUpdate', codeContent);

  // Listen for code changes
  socket.on('codeChange', (newCode) => {
    codeContent = newCode;
    socket.broadcast.emit('codeUpdate', codeContent);
  });

  socket.on('disconnect', () => {
    // Handle disconnect if needed
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
}); 