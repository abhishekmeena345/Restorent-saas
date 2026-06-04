const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { createServer } = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(express.json());
app.use(cors());

// ==========================================
// 📌 MONGODB CONNECTION
// ==========================================
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Atlas Connected Successfully!'))
  .catch((err) => console.log('❌ MongoDB Connection Error:', err.message));

// ==========================================
// 📌 SOCKET.IO
// ==========================================
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('join-kitchen', (restaurantId) => {
    socket.join(`kitchen-${restaurantId}`);
    console.log(`Socket ${socket.id} joined kitchen-${restaurantId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible in routes
app.set('io', io);

// ==========================================
// 📌 ROUTES CONNECT
// ==========================================
app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/tables', require('./routes/table'));
app.use('/api/orders', require('./routes/order'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/public', require('./routes/public'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/bills', require('./routes/bill'));  

// ==========================================
// 📌 TEST ROUTE
// ==========================================
app.get('/', (req, res) => {
  res.json({ 
    message: 'DineSync API is running!',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    time: new Date().toLocaleTimeString()
  });
});

// ==========================================
// 📌 SERVER START
// ==========================================
const PORT = process.env.PORT || 5001;

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});