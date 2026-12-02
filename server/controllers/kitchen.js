const OrderDetails = require("../models/OrderDetails");
const TableSession = require("../models/TableSession");

async function GetAllOrders(req, res) {
       const { restaurantId } = req.user;
       
       const activeSessions = await TableSession.find({        // find all order of active session  
              restaurantId,
              isSessionActive: true
       }).select("_id");

       const activeSessionIds = activeSessions.map(
              session => session._id
       );

       const AllOrders = await OrderDetails.find({
              restaurantId,
              sessionId: { $in: activeSessionIds },
       }).sort({ createdAt: 1 });
       if (!AllOrders) {
              return res.json({
                     success: false,
                     message: "Order not fetch..."
              })
       }
       return res.json({
              AllOrders,
              success: true,
              message: "Order fetch succefully...."
       })
}

async function handleUpdateOrderStatus(req, res) {      // update by kitchen
       const { orderId } = req.params;
       if (!orderId) {
              return res.json({
                     success: false,
                     message: "OrderId not fetch..."
              })
       }
       const OrderData = await OrderDetails.findOne({ _id: orderId, })
       if (!OrderData) {
              return res.json({
                     success: false,
                     message: "Order Data not fetch..."
              })
       }
       if (OrderData.status == "Pending") {
              OrderData.status = "Preparing"
       } else if (OrderData.status == "Preparing") {
              OrderData.status = "Ready"
       } else {
              return res.json({
                     success: false,
                     message: "Order status not update..."
              })
       }
       await OrderData.save();
       // real time updates for customer...
       const io = req.app.get("io");
       const room = String(OrderData.sessionId);
       const response = {
              message: `Order By ${OrderData.customerName} is ${OrderData.status}`,
              sessionId: OrderData.sessionId,
              orderId: OrderData._id,
              orderStatus: OrderData.status,
              totalAmount: OrderData.orders.reduce((total, item) => {
                     return total + (item.price * item.quantity);
              }, 0)
       }
       io.to(room).emit("update-OrderStatus", response);

       // for admin ui Update
       const room1 = String(OrderData.restaurantId);
       const response1 = {
              message: `Order By ${OrderData.customerName} is ${OrderData.status}`,
              sessionId: OrderData.sessionId,
              orderId: OrderData._id,
              orderStatus: OrderData.status,
              totalAmount: OrderData.orders.reduce((total, item) => {
                     return total + (item.price * item.quantity);
              }, 0)
       }
       io.to(room1).emit("update-OrderStatus", response1);
       return res.json({
              success: true,
              message: "Order status update succefully....",
              response: {
                     orderId: OrderData._id,
                     status: OrderData.status,
              },
       })
}
async function handleRequestForserved(req, res) {
       try {
              const { orderId } = req.params;
              if (!orderId) {
                     return res.json({
                            success: false,
                            message: "OrderId not fetch..."
                     })
              }
              const OrderData = await OrderDetails.findOne({ _id: orderId, })
              if (!OrderData) {
                     return res.json({
                            success: false,
                            message: "Order Data not fetch..."
                     })
              }
              // admin UI socket
              const io = req.app.get("io");
              const roomForAdmin = String(OrderData.restaurantId);
              const responseForAdmin = {
                     message: `kitchen has request for served the order for table ${OrderData.tableNumber}`,
              }
              io.to(roomForAdmin).emit("request-for-served", responseForAdmin);

              return res.json({
                     success: true,
                     message: "request for served succefully....",
              })
       } catch (error) {

       }
}
module.exports = { GetAllOrders, handleUpdateOrderStatus, handleRequestForserved }