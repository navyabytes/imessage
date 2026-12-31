import express from 'express';
import { Server } from 'socket.io';
import http from 'http';
import { verifyToken } from '@clerk/backend';
import User from '../models/user.model.js';


const app = express();
const server = http.createServer(app);


const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: [allowedOrigin],
    credentials: true
  }
});

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token || !process.env.CLERK_SECRET_KEY) return next(new Error('Unauthorized'));

    const claims = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
    const user = await User.findOne({ clerkId: claims.sub }).select('_id');
    if (!user) return next(new Error('User profile not found'));

    socket.userId = user._id.toString();
    next();
  } catch (error) {
    next(new Error('Unauthorized'));
  }
});

//online users map = {userId: socketId}
const userSocketMap = {};

io.on("connection", (socket) => {
    const userId = socket.userId;
    userSocketMap[userId] = socket.id;

    //io.emit() sends event to everyone - broadcast
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    //socket.on is used to listen for events
    socket.on("disconnect", () => {
        if(userSocketMap[userId] === socket.id) delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    })
})

const getReceiverSocketId = (userId) => {
    return userSocketMap[userId];
};

export {app,server,io,getReceiverSocketId};
