const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chatboard';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.log('❌ MongoDB Connection Error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  phone: { type: String, unique: true, required: true },
  name: String,
  avatar: String,
  lastSeen: { type: Date, default: Date.now },
  contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isOnline: { type: Boolean, default: false }
}, { timestamps: true });

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  isRead: { type: Boolean, default: false },
  messageType: { type: String, default: 'text' }
});

const User = mongoose.model('User', userSchema);
const Message = mongoose.model('Message', messageSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'chatboard-secret-key-2024';

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// User Registration/Login with Phone
app.post('/api/auth/verify-phone', async (req, res) => {
  try {
    const { phone, name } = req.body;
    
    console.log('📱 Phone verification request:', phone);
    
    let user = await User.findOne({ phone });
    
    if (!user) {
      // New user - create account
      user = new User({ 
        phone, 
        name: name || `User${phone.slice(-4)}` 
      });
      await user.save();
      console.log('✅ New user created:', phone);
    } else {
      console.log('✅ Existing user found:', phone);
    }

    // Update online status
    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        phone: user.phone,
        name: user.name
      }, 
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        avatar: user.avatar,
        isOnline: user.isOnline
      }
    });
  } catch (error) {
    console.error('❌ Auth error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Authentication failed' 
    });
  }
});

// Get user contacts
app.get('/api/contacts', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate('contacts', 'phone name avatar isOnline lastSeen');
    
    res.json({
      success: true,
      contacts: user.contacts
    });
  } catch (error) {
    console.error('❌ Contacts error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch contacts' 
    });
  }
});

// Add contact by phone number
app.post('/api/contacts/add', authenticateToken, async (req, res) => {
  try {
    const { phone } = req.body;
    
    console.log('👥 Adding contact:', phone);
    
    // Find user by phone
    const contactUser = await User.findOne({ phone });
    if (!contactUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found with this phone number'
      });
    }

    // Add to contacts
    const user = await User.findById(req.user.userId);
    if (!user.contacts.includes(contactUser._id)) {
      user.contacts.push(contactUser._id);
      await user.save();
    }

    console.log('✅ Contact added successfully');

    res.json({
      success: true,
      contact: {
        id: contactUser._id,
        phone: contactUser.phone,
        name: contactUser.name,
        avatar: contactUser.avatar,
        isOnline: contactUser.isOnline,
        lastSeen: contactUser.lastSeen
      }
    });
  } catch (error) {
    console.error('❌ Add contact error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to add contact' 
    });
  }
});

// Get messages with a contact
app.get('/api/messages/:contactId', authenticateToken, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user.userId, receiver: req.params.contactId },
        { sender: req.params.contactId, receiver: req.user.userId }
      ]
    })
    .sort({ timestamp: 1 })
    .populate('sender receiver', 'name avatar phone');
    
    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('❌ Messages error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch messages' 
    });
  }
});

// Socket.io for real-time messaging
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('🔗 User connected:', socket.id);

  socket.on('join', (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.join(userId);
    console.log(`👤 User ${userId} joined`);
  });

  socket.on('sendMessage', async (data) => {
    try {
      const { senderId, receiverId, text } = data;
      
      console.log('💬 New message:', { senderId, receiverId, text });
      
      const message = new Message({
        sender: senderId,
        receiver: receiverId,
        text
      });
      
      await message.save();
      await message.populate('sender receiver', 'name avatar phone');

      // Send to both sender and receiver
      io.to(senderId).to(receiverId).emit('newMessage', message);
      
      console.log('✅ Message delivered');
    } catch (error) {
      console.error('❌ Send message error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('🔴 User disconnected:', socket.id);
    // Remove from connected users
    for (let [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        break;
      }
    }
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 ChatBoard Backend Server running on port ${PORT}`);
  console.log(`📱 API Base URL: http://localhost:${PORT}`);
  console.log(`🔗 MongoDB: ${MONGODB_URI}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await mongoose.connection.close();
  process.exit(0);
});