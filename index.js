// index.js
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { app } from './app.js';
import http from 'http';
import { Server } from 'socket.io';
import { setSocketIO } from './utils/socket.js';

dotenv.config();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN,
    credentials: true
  }
});
setSocketIO(io);

app.use((req, res, next) => {
  req.io = io;
  next();
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('joinRoom', ({ userId, otherId }) => {
    const room = [userId, otherId].sort().join('_');
    socket.join(room);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Connect to database
await connectDB();

// Start server only in development
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 8000;
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

// Export for Vercel
export default app;