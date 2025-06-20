const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');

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

  // Listen for code execution requests
  socket.on('runCode', async ({ code, language }) => {
    console.log('Received runCode:', { language, code: code.slice(0, 30) }); // log first 30 chars
    try {
      // Map frontend language to Piston API language and version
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
      socket.emit('runResult', result);
    } catch (err) {
      console.error('Error running code:', err.response?.data || err.message);
      socket.emit('runResult', 'Error running code: ' + (err.response?.data?.message || err.message));
    }
  });

  socket.on('disconnect', () => {
    // Handle disconnect if needed
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
}); 