const express = require("express");       // Import Express
const cors = require("cors");             // use for enabling client request
const http = require("http");
const { Server } = require("socket.io");
const app = express();
const cookieParser = require("cookie-parser");   // allows Express to easily read cookies sent by the browser
const OrderDetails = require("./models/OrderDetails");
app.use(cookieParser());

// Create HTTP server
const server = http.createServer(app);

const allowedOrigins = [           // client request which is express only allow
       "http://localhost:5174",
       "http://localhost:5173",
       "https://scan-to-serve-xi-blush.vercel.app",
];

// Create Socket.IO server
const io = new Server(server, {
       cors: {
              origin: allowedOrigins,
              methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
              credentials: true,
       },
});
app.set("io", io);
// Basic connection setup
io.on("connection", (socket) => {
       socket.on("join-restaurant", async (restaurantId, callback) => {
              try {
                     if (!restaurantId) return;
                     const room = String(restaurantId);
                     await socket.join(room);
                     callback?.({ success: true, room });
              } catch (error) {
                     console.error("Error joining restaurant room:", error);
                     callback?.({ success: false });
              }
       });

       socket.on("join-session", async (sessionId, callback) => {
              try {
                     if (!sessionId) return;
                     const room = sessionId;
                     await socket.join(room);
                     callback?.({ success: true, room });
              } catch (error) {
                     console.error("Error joining restaurant room:", error);
                     callback?.({ success: false });
              }
       });

       socket.on("disconnect", (reason) => {
              console.log("Client disconnected:", socket.id, reason);
       });
});

app.use(      // It controls which websites are allowed to make requests to your backend.
       cors({
              origin(origin, callback) {
                     if (!origin || allowedOrigins.includes(origin)) {
                            return callback(null, true);
                     }
                     callback(new Error("Not allowed by CORS"));
              },
              credentials: true,   // enable cookies 
       })
);
setInterval(async () => {
       try {
              const twoMinutesAgo = new Date(
                     Date.now() - 0.3 * 60 * 1000
              );

              const servedOrders = await OrderDetails.find({
                     status: "Ready",
                     updatedAt: { $lte: twoMinutesAgo },
              });

              for (const order of servedOrders) {
                     io.to(String(order.restaurantId)).emit(
                            "marked-autoServed-Order",
                            {
                                   orderId: String(order._id),
                                   message: "Order automatically marked Served",
                                   sessionId: order.sessionId,
                                   customerReceived: "Pending"
                            }
                     );
                     io.to(String(order.sessionId)).emit(
                            "marked-autoServed-Order",
                            {
                                   orderId: String(order._id),
                                   message: `Your order has been marked as served! If you haven't received your food yet, please contact the restaurant staff.`,
                                   sessionId: order.sessionId,
                                   orderStatus: "Served",
                                   customerReceived: "Pending"
                            }
                     );

                     await OrderDetails.findByIdAndUpdate(order._id, {
                            status: "Served",
                            customerReceived: "Pending"
                     });
              }
       } catch (error) {
              console.error("Kitchen interval error:", error);
       }
}, 4000);
app.use(express.json());    //  it automatically parse request(json data) into js Object and store in (req.body)

module.exports = { app, server, io };