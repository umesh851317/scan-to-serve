const OrderDetails = require("../models/OrderDetails");
const PaymentDetails = require("../models/Payment");
const Table = require("../models/Table");
const TableSession = require("../models/TableSession");

async function GetTableSessionDetails(req, res) {
       try {
              const { sessionId } = req.params;
              const sessionDetails = await TableSession.findOne({ _id: sessionId })
              if (!sessionDetails) {
                     return res.status(404).json({
                            success: false,
                            message: "Session details not found...."
                     })
              }
              // Members
              const members = sessionDetails.customerSummary;

              // payment Request
              const paymentRequest = await PaymentDetails.find({
                     sessionId: sessionId,
                     paymentMethod: "CASH",
                     paymentstatus: "PENDING"
              })

              // if (paymentRequest.length > 0) {
              //        return res.status(404).json({
              //               error: error,
              //               success: false,
              //               message: "there is not payment request generate yet...."
              //        })
              // }

              const orders = await OrderDetails.find({ sessionId })
              if (!orders) {
                     return res.status(404).json({
                            error: error,
                            success: false,
                            message: "Order not found...."
                     })
              }

              const orderData = orders.map((order) => {
                     const orderTotal = order.orders.reduce((total, item) => {
                            return total + (item.price * item.quantity);
                     }, 0);

                     return {
                            ...order.toObject(),
                            orderTotal
                     };
              });
              return res.status(200).json({
                     response: {
                            members,
                            paymentRequest,
                            SessionOrders: orderData,
                            sessionEnd: !sessionDetails.isSessionActive
                     },
                     success: true,
                     message: "Fetch succefully...."
              })
       } catch (error) {
              console.log(error)
              return res.status(500).json({
                     error: error,
                     success: false,
                     message: "server error...."
              })
       }
}

async function handleAcceptRequestCashPayment(req, res) {
       const { cashPaymentId } = req.params;

       const cashRequest = await PaymentDetails.findById(cashPaymentId);
       if (!cashRequest) {
              return res.status(404).json({
                     error: error,
                     success: true,
                     message: "Payment request not found...."
              })
       }

       const orderIds = cashRequest.orderDetails.map(
              (order) => order.orderId
       );
       const updatedOrders = await OrderDetails.updateMany(
              {
                     _id: { $in: orderIds },
                     paymentStatus: "PENDING"
              },
              {
                     $set: {
                            paymentStatus: "PAID"
                     }
              }
       );
       cashRequest.paymentstatus = "SUCCESS"

       cashRequest.save();

       // for real time updates
       const io = req.app.get("io");
       const room = String(cashRequest.sessionId)
       const response = {
              message: `cash Payment Accepted...`,
              orderIds: orderIds,
              sessionId: cashRequest.sessionId,
       }
       io.to(room).emit("cash-Accepted", response);
       return res.json({
              cashRequest, updatedOrders,
              success: true,
              message: "cash Accepted...."
       })
}

async function handleCreateCashPaymentByAdmin(req, res) {
       try {
              const { selectOrderIds, sessionId, tableId } = req.body.payload
              const { restaurantId } = req.user
              if (!selectOrderIds && selectOrderIds.length < 0) {
                     return res.json({
                            success: false,
                            message: "orders id not recieve"
                     })
              }
              const ordersData = await OrderDetails.find({
                     _id: { $in: selectOrderIds },
                     paymentStatus: "UNPAID",
              });
              if (!ordersData.length) {
                     return res.json({
                            success: false,
                            message: "orders Details not recieve"
                     })
              }
              const orderDetails = []
              const totalAmount = ordersData.reduce((total, order) => {
                     const orderTotal = order.orders.reduce((sum, item) => {
                            return sum + item.price * item.quantity;
                     }, 0);
                     const totatlQuantity = order.orders.reduce((sum, item) => {
                            return sum + item.quantity;
                     }, 0);
                     const orderPayLoad = {
                            orderId: order._id,
                            Quantity: totatlQuantity,
                            orderTotal: orderTotal
                     }
                     orderDetails.push(orderPayLoad)
                     return total + orderTotal;
              }, 0);
              if (!totalAmount) {
                     return res.json({
                            success: false,
                            message: `total amount not calculate... `
                     })
              }
              const paymentDetails = await PaymentDetails.create({
                     restaurantId: restaurantId,
                     sessionId: sessionId,
                     tableId: tableId,
                     customerId: null,
                     orderDetails: orderDetails,
                     amount: totalAmount,
                     paymentMethod: "CASH",
                     paymentstatus: "SUCCESS"
              })
              const updateOrdersData = await OrderDetails.updateMany(
                     {
                            _id: { $in: selectOrderIds },
                            paymentStatus: "UNPAID",
                     },
                     {
                            $set: {
                                   paymentStatus: "PAID",
                                   paymentId: paymentDetails._id,
                            },
                     }
              );
              if (!updateOrdersData) {
                     return res.json({
                            success: false,
                            message: "request failed for cash payment"
                     })
              }
              // for real time updates
              const io = req.app.get("io");
              const room = String(sessionId)
              const response = {
                     message: `cash Payment Accepted...`,
                     orderIds: selectOrderIds,
                     sessionId: sessionId,
              }
              io.to(room).emit("cash-Accepted", response);
              return res.status(201).json({
                     success: true,
                     message: `cash payment accepted`
              })
       } catch (error) {
              console.log(error)
              return res.status(500).json({
                     success: false,
                     message: error
              })
       }
}

async function handleEndTableSessionByAdmin(req, res) {
       const { sessionId } = req.params;
       const isSessionExist = await TableSession.findById(sessionId);
       if (!isSessionExist) {
              return res.json({
                     success: false,
                     message: "session not found..."
              })
       }
       if (!isSessionExist.isSessionActive) {
              return res.status(404).json({
                     success: true,
                     message: "session already end..."
              })
       }
       const isAllorderPaid = await OrderDetails.find({
              sessionId: sessionId,
              paymentStatus: { $ne: "PAID" },
              status: { $ne: "Cancel" },
       });
       if (isAllorderPaid.length > 0) {
              return res.json({
                     success: false,
                     message: "Paid all orders first..."
              })
       }
       await TableSession.findByIdAndUpdate(
              sessionId,
              { isSessionActive: false },
              { returnDocument: "after", }
       );
       await Table.findOneAndUpdate(
              { sessionId: sessionId },
              {
                     $set: {
                            isOccupied: false,
                            sessionId: null,
                     },
                     $unset: {
                            pin: 1,
                     },
              },
              { returnDocument: "after", }
       );
       if (!sessionId) return;
       const room = sessionId;
       // Notify only customers in this session
       const io = req.app.get("io");
       io.to(room).emit("session-endByAdmin", {
              sessionId,
              message: "The restaurant has ended your table session.",
       });
       return res.status(200).json({
              success: true,
              message: "session end succefully..."
       })


}

async function handlePaymentRequest(req, res) {
       try {
              const { restaurantId } = req.user;

              const paymentRequest = await PaymentDetails.find({
                     restaurantId,
                     paymentMethod: "CASH",
                     paymentstatus: "PENDING"
              });

              return res.status(200).json({
                     success: true,
                     message: "Payment requests fetched successfully",
                     paymentRequest
              });

       } catch (error) {
              console.error("Error fetching payment requests:", error);
              return res.status(500).json({
                     success: false,
                     message: "Internal server error",
                     error: error.message
              });
       }
}

module.exports = { GetTableSessionDetails, handleAcceptRequestCashPayment, handleCreateCashPaymentByAdmin, handleEndTableSessionByAdmin, handlePaymentRequest }