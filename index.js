const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { nanoid } = require("nanoid");

app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
   cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"],
   },
});

const rooms = {};

const createPrivateRoomCode = () => {
   let code;
   do {
      code = nanoid(6);
   } while (rooms[code]);
   return code;
};

io.on("connection", (socket) => {
   console.log("User connected:", socket.id);

   socket.on("createRoom", (callback) => {
      const roomCode = createPrivateRoomCode();
      rooms[roomCode] = { users: [socket.id] };
      socket.join(roomCode);
      console.log("Room created:", roomCode);
      callback({ roomCode });
   });

   socket.on("joinRoom", (roomCode, callback) => {
      const room = rooms[roomCode];
      if (!room) return callback({ error: "Room not found"});

      room.users.push(socket.id);
      socket.join(roomCode);
      console.log(socket.id, "joined room", roomCode);
      socket.to(roomCode).emit("userJoined", { socketId: socket.id});

      callback({ success: true, roomCode });
   })
});

server.listen(3001, () => {
   console.log("Server is running");
});