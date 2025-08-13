import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

let io;
const connectedUsers = new Map();
const chatRooms = new Map();
const supportAgents = new Map();

// Initialize Socket.io
export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? ['https://yourdomain.com'] 
        : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.isAdmin ? 'admin' : 'user';
      socket.username = user.username;
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.username} (${socket.userId})`);
    
    // Store connected user
    connectedUsers.set(socket.userId, {
      socketId: socket.id,
      username: socket.username,
      role: socket.userRole,
      lastSeen: new Date()
    });

    // Join user to their personal room for notifications
    socket.join(`user_${socket.userId}`);
    
    // If admin, join admin room
    if (socket.userRole === 'admin') {
      socket.join('admin');
      supportAgents.set(socket.userId, socket.id);
    }

    // Live Chat Support
    socket.on('join_support_chat', async (data) => {
      const chatRoomId = `support_${socket.userId}`;
      socket.join(chatRoomId);
      
      if (!chatRooms.has(chatRoomId)) {
        chatRooms.set(chatRoomId, {
          id: chatRoomId,
          userId: socket.userId,
          username: socket.username,
          messages: [],
          status: 'waiting', // waiting, active, closed
          createdAt: new Date(),
          assignedAgent: null
        });
        
        // Notify available support agents
        socket.to('admin').emit('new_support_request', {
          chatRoomId,
          userId: socket.userId,
          username: socket.username,
          timestamp: new Date()
        });
      }
    });

    // Support agent joins chat
    socket.on('agent_join_chat', ({ chatRoomId }) => {
      if (socket.userRole === 'admin') {
        socket.join(chatRoomId);
        const chatRoom = chatRooms.get(chatRoomId);
        if (chatRoom) {
          chatRoom.status = 'active';
          chatRoom.assignedAgent = {
            id: socket.userId,
            username: socket.username
          };
          
          // Notify user that agent joined
          socket.to(chatRoomId).emit('agent_joined', {
            agentName: socket.username,
            timestamp: new Date()
          });
        }
      }
    });

    // Send message in support chat
    socket.on('send_support_message', ({ chatRoomId, message }) => {
      const chatRoom = chatRooms.get(chatRoomId);
      if (chatRoom) {
        const messageData = {
          id: Date.now(),
          senderId: socket.userId,
          senderName: socket.username,
          message: message,
          timestamp: new Date(),
          senderType: socket.userRole === 'admin' ? 'agent' : 'user'
        };
        
        chatRoom.messages.push(messageData);
        
        // Send message to all participants in the chat room
        io.to(chatRoomId).emit('new_support_message', messageData);
      }
    });

    // Real-time Order Tracking
    socket.on('track_order', ({ orderId }) => {
      socket.join(`order_${orderId}`);
    });

    // Real-time Inventory Updates
    socket.on('subscribe_product', ({ productId }) => {
      socket.join(`product_${productId}`);
    });

    // Live Notifications
    socket.on('mark_notification_read', ({ notificationId }) => {
      // Handle notification read status
      socket.emit('notification_marked_read', { notificationId });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.username}`);
      connectedUsers.delete(socket.userId);
      
      if (socket.userRole === 'admin') {
        supportAgents.delete(socket.userId);
      }
    });
  });

  return io;
};

// Utility functions for emitting events
export const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user_${userId}`).emit(event, data);
  }
};

export const emitToAdmins = (event, data) => {
  if (io) {
    io.to('admin').emit(event, data);
  }
};

export const emitOrderUpdate = (orderId, data) => {
  if (io) {
    io.to(`order_${orderId}`).emit('order_status_update', data);
  }
};

export const emitInventoryUpdate = (productId, data) => {
  if (io) {
    io.to(`product_${productId}`).emit('inventory_update', data);
  }
};

export const emitToAll = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

export const getConnectedUsers = () => {
  return Array.from(connectedUsers.values());
};

export const getChatRooms = () => {
  return Array.from(chatRooms.values());
};

export { io };
