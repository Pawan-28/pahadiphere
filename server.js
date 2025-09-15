const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const Message = require('./src/lib/models/Message')
const jwt = require('jsonwebtoken');
const User = require('./src/lib/models/User')
const mongoose = require('mongoose'); // mongoose for ObjectId

const dev = process.env.NODE_ENV !== 'production';
console.log(process.env.NODE_ENV, 'dev==========');

const port = process.env.PORT || 3000;
const hostname = dev ? 'localhost' : process.env.NEXT_PUBLIC_DEV_SERVER;
// const hostPort = dev ? `http://${hostname}:${port}` : `https://${process.env.NEXT_PUBLIC_DEV_SERVER}`;
const hostPort = 'https://pahadiphere.com';

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(async () => {

  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      const { pathname, query } = parsedUrl

      if (pathname === '/a') {
        await app.render(req, res, '/a', query)
      } else if (pathname === '/b') {
        await app.render(req, res, '/b', query)
      } else {
        await handle(req, res, parsedUrl)
      }
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('Internal server error')
    }
  })

  const io = new Server(httpServer, {
    path: '/api/socketio',
    addTrailingSlash: false,
    cors: {
      origin: hostPort,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  global.io = io;

  const socketCurrentRoom = new Map();

  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    console.log(`[Socket Auth] Socket ${socket.id} attempting connection. Token provided: ${!!token}`);
    if (!token) {
      console.warn(`[Socket Auth] Auth error for socket ${socket.id}: No token provided.`);
      return next(new Error('Authentication error: No token provided.'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.currentUserId = decoded.id || decoded.userId;
      if (!socket.currentUserId) {
        console.warn(`[Socket Auth] Auth error for socket ${socket.id}: Invalid token payload (missing id/userId). Decoded:`, decoded);
        return next(new Error('Authentication error: Invalid token payload.'));
      }
      console.log(`[Socket Auth] Socket ${socket.id} authenticated successfully with user ID: ${socket.currentUserId}`);
      next();
    } catch (err) {
      console.warn(`[Socket Auth] Auth error for socket ${socket.id}: Invalid token. Error:`, err.message);
      const errorMessage = err.name === 'TokenExpiredError' ? 'Authentication error: Token expired.' : `Authentication error: Invalid token (${err.message}).`;
      return next(new Error(errorMessage));
    }
  });

  // Function to get total unread count for a user
  const getTotalUnreadCount = async (userId) => {
    try {
      const count = await Message.countDocuments({
        receiver: new mongoose.Types.ObjectId(userId),
        seen: false
      });
      return count;
    } catch (error) {
      console.error(`Error getting total unread count for user ${userId}:`, error);
      return 0;
    }
  };

  io.on('connection', async (socket) => { // Made the callback async
    console.log(`[Socket Connection] Socket connected: ${socket.id} by user: ${socket.currentUserId}`);

    const currentUserId = socket.currentUserId.toString();
    socket.join(currentUserId); // User's personal room for notifications
    console.log(`[Socket Connection] User ${currentUserId} (socket ${socket.id}) joined personal room: ${currentUserId}`);

    // On connection, send the total unread count to the user
    const initialUnreadCount = await getTotalUnreadCount(currentUserId);
    socket.emit('totalUnreadCount', initialUnreadCount);
    console.log(`[Socket Connection] Emitted initial totalUnreadCount (${initialUnreadCount}) to user ${currentUserId}`);

    socket.on('error', (err) => {
      console.error(`[Socket Error] Socket ${socket.id} (User: ${socket.currentUserId}) encountered an error:`, err);
      socket.emit('chatError', `An internal server error occurred: ${err.message}`);
    });

    socket.on('joinRoom', async ({ otherUserId }) => {
      console.log(`[Join Room] Received joinRoom request from socket ${socket.id} (User: ${socket.currentUserId}) for otherUserId: ${otherUserId}`);
      if (!otherUserId || otherUserId.toString() === currentUserId) {
        socket.emit('chatError', 'Invalid chat partner ID.');
        console.warn(`[Join Room] Invalid joinRoom request from ${socket.id}: otherUserId ${otherUserId} is invalid or same as current user.`);
        return;
      }

      const previousRoomId = socketCurrentRoom.get(socket.id);
      if (previousRoomId && socket.rooms.has(previousRoomId)) {
        socket.leave(previousRoomId);
        console.log(`[Join Room] Socket ${socket.id} left room: ${previousRoomId}`);
      }

      const sortedUserIds = [currentUserId, otherUserId].sort();
      const newRoomId = `${sortedUserIds[0]}-${sortedUserIds[1]}`;

      socket.join(newRoomId);
      socketCurrentRoom.set(socket.id, newRoomId);
      console.log(`[Join Room] User ${currentUserId} (socket ${socket.id}) joined room: ${newRoomId}`);
      socket.emit('joinedRoom', newRoomId);

      try {
          await Message.updateMany(
              { sender: new mongoose.Types.ObjectId(otherUserId), receiver: new mongoose.Types.ObjectId(currentUserId), seen: false },
              { $set: { seen: true, seenAt: new Date() } }
          );
          console.log(`[Server] Marked messages as seen for user ${currentUserId} from ${otherUserId}`);

          const updatedUnreadCount = await getTotalUnreadCount(currentUserId);
          io.to(currentUserId).emit('totalUnreadCount', updatedUnreadCount);
          console.log(`[Server] Emitted updated totalUnreadCount (${updatedUnreadCount}) to user ${currentUserId}`);

      } catch (error) {
          console.error(`[Server] Error marking messages as seen on joinRoom for user ${currentUserId} and partner ${otherUserId}:`, error);
      }
    });

    socket.on('sendMessage', async ({ senderId, receiverId, message, imageUrl, roomId, messageType = 'text', clientMessageId }) => {
      console.log(`[Send Message] Received message from ${senderId} to ${receiverId} in room ${roomId}, type: ${messageType}`);
      if (senderId !== socket.currentUserId.toString()) {
        console.warn(`[Send Message] Unauthorized message send attempt: ${senderId} vs ${socket.currentUserId}`);
        socket.emit('chatError', 'Unauthorized message send attempt.');
        return;
      }

      const sortedUserIds = [senderId, receiverId].sort();
      const expectedRoomId = `${sortedUserIds[0]}-${sortedUserIds[1]}`;

      if (roomId !== expectedRoomId) {
        console.error(`[Send Message] Mismatch room ID: Expected ${expectedRoomId}, received ${roomId}. Socket: ${socket.id}`);
        socket.emit('chatError', 'Invalid room ID for message.');
        return;
      }

      if (messageType === 'text') {
        if (!message || !message.trim()) {
          socket.emit('chatError', 'Text message cannot be empty.');
          return;
        }
        imageUrl = null;
      } else if (messageType === 'image') {
        if (!imageUrl || !imageUrl.trim()) {
          socket.emit('chatError', 'Image URL cannot be empty for image message.');
          return;
        }
        message = null;
      } else {
        socket.emit('chatError', 'Invalid message type.');
        return;
      }

      try {
        let receiverIsActiveInRoom = false;

        for (const [sId, connectedSocket] of io.of('/').sockets) {
            if (connectedSocket.currentUserId && connectedSocket.currentUserId.toString() === receiverId && connectedSocket.rooms.has(roomId)) {
                receiverIsActiveInRoom = true;
                break;
            }
        }

        const isSeen = receiverIsActiveInRoom;
        console.log(`[Send Message] Receiver (${receiverId}) is active in room (${roomId}): ${receiverIsActiveInRoom}. Message will be seen: ${isSeen}`);

        const newMessage = new Message({
          roomId,
          sender: new mongoose.Types.ObjectId(senderId), // Ensure ObjectId
          receiver: new mongoose.Types.ObjectId(receiverId), // Ensure ObjectId
          message: message,
          imageUrl: imageUrl,
          timestamp: new Date(),
          messageType: messageType,
          seen: isSeen, // Seen status set based on receiver's activity
        });
        await newMessage.save();
        console.log(`[Server] Message saved to DB: ${newMessage._id} in room ${roomId}. Seen status: ${newMessage.seen}`);

        // Emit to active chat room, include clientMessageId for optimistic UI deduplication
        console.log('Emitting newMessage with clientMessageId:===================', clientMessageId);
        io.to(roomId).emit('newMessage', {
          ...newMessage.toObject(),
          clientMessageId: clientMessageId || null,
        });
        console.log(`[Server] Emitted 'newMessage' to room================: ${clientMessageId}`);

        // If the receiver is not in the room (offline or in another chat) AND it's not a self-message
        console.log(senderId, "senderId=>>>>");
        console.log(receiverId, "receiverId=>>>>");
        // console.log(isSeen, "isSeen=>>>>");
        
        if (senderId !== receiverId) {
            // Fetch sender's name for notification toast
            const senderUser = await User.findById(senderId);
            const senderName = senderUser ? `${senderUser.firstName} ${senderUser.lastName || ''}`.trim() : 'Unknown User';

            // Send full message object for notification, including sender name
            io.to(receiverId).emit('newNotificationMessage', {
                ...newMessage.toObject(), // Convert mongoose doc to plain object
                senderName: senderName, // Add sender's name for toast
                clientMessageId: clientMessageId || null,
            });
            console.log(`[Server] 'newNotificationMessage' event emitted to receiver's personal room: ${receiverId}. (Receiver not in chat room)`);
            
            // Increment total unread count for the receiver
            const updatedUnreadCount = await getTotalUnreadCount(receiverId);
            io.to(receiverId).emit('totalUnreadCount', updatedUnreadCount);
            console.log(`[Server] Emitted updated totalUnreadCount (${updatedUnreadCount}) to receiver ${receiverId}`);
        } else if (senderId === receiverId) {
             // Self-message, no notification or total unread count update needed
        } else {
            console.log(`[Server] Receiver (${receiverId}) is active in room. No 'newNotificationMessage' or totalUnreadCount update needed.`);
        }

      } catch (error) {
        console.error('[Send Message] Error saving or emitting message:', error);
        socket.emit('chatError', 'Failed to send message.');
      }
    });

    socket.on('disconnect', async (reason) => { // Made the callback async
      console.log(`[Socket Disconnect] Socket disconnected: ${socket.id} (User: ${socket.currentUserId || 'N/A'}) because: ${reason}`);
      socketCurrentRoom.delete(socket.id);
    });
  });

  httpServer.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on ${hostPort}`);
    console.log(`> Socket.IO server running on ${hostPort}${io.path()}`);
  });
}).catch((err) => {
  console.error('Failed to prepare Next.js app or start server:', err);
  process.exit(1);
});