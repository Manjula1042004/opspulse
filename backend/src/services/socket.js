const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

let io;

// Real-time updates: each user joins a private room
function initSocket(server) {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' } });

  io.use((socket, next) => {
    try {
      const { userId } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      socket.join(userId);
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });
}

// Tells a user's open screens that something changed
function notify(userId) {
  sendToUser(userId, 'changed');
}

function sendToUser(userId, event, data) {
  io?.to(String(userId)).emit(event, data);
}

module.exports = { initSocket, notify, sendToUser };
