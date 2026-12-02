const Menu = require("../models/Menu");
const OrderDetails = require("../models/OrderDetails");

async function handleCreateOrder(req, res) {
       const { menuItem, description } = req.body
       const { tableId, tableNumber, customerId, customerName, restaurantId, sessionId } = req.customerDetails;
       const ordersDetails = await Promise.all(
              menuItem.map(async (item) => {
                     const menu = await Menu.findById(item.menuId);
                     if (!menu) {
                            return res.json({
                                   success: false,
                                   message: "Menu item not found...."
                            })
                     }
                     return {
                            itemName: menu.name,
                            menuId: menu._id,
                            quantity: item.quantity,
                            price: menu.price,
                            // description: item.description,
                            // status: "Pending"
                     };
              })
       );
       const order = await OrderDetails.create({
              sessionId,
              tableId,
              tableNumber,
              restaurantId,
              customerId,
              customerName,
              orders: ordersDetails,
              description
       })
       if (!order) {
              return res.json({
                     success: false,
                     message: "Order not  created....."
              })
       }
       // for real time updates
       const io = req.app.get("io");
       const room = String(restaurantId)
       const orderData = {
              ...order.toObject(),
              orderTotal: order.orders.reduce((total, item) => {
                     return total + item.price * item.quantity;
              }, 0),
       };
       io.to(room).emit("new-Order", {
              message: "new order received!",
              newOrder: orderData,
              sessionId: sessionId
       });
       const newOrder = {
              ...order.toObject(),
              totalAmount: order.orders.reduce((total, item) => {
                     return total + item.price * item.quantity;
              }, 0),
       };
       return res.json({
              success: true,
              message: "Order placed Succefully.....",
              orderData: newOrder
       })
}

async function handleGetAllSessionOrders(req, res) {
       const { sessionId } = req.params;
       if (!sessionId) {
              return res.json({
                     success: false,
                     message: "session id not found....."
              })
       }
       const sessionDetails = await OrderDetails.find({ sessionId: sessionId })
       const ordersWithTotal = sessionDetails.map((order) => {
              const totalAmount = order.orders.reduce((total, item) => {
                     return total + (item.price * item.quantity);
              }, 0);

              return {
                     ...order.toObject(),
                     totalAmount
              };
       });

       if (!sessionDetails) {
              return res.json({
                     success: false,
                     message: "session data not found....."
              })
       }
       return res.json({
              success: false,
              message: "session data fatch succefully.....",
              orders: ordersWithTotal
       })

}

async function handleCancelOrderByCustomer(req, res) {
       const { OrderId } = req.params;
       const { customerId, restaurantId } = req.customerDetails
       const order = await OrderDetails.findById({ _id: OrderId })
       if (order.paymentStatus == "PAID") {
              return res.json({
                     success: false,
                     message: "orders is already paid please contact restaurent....."
              })
       }
       if (!order) {
              return res.json({
                     success: false,
                     message: "orders details not found....."
              })
       }

       if (customerId !== order.customerId.toString()) {
              return res.json({
                     success: false,
                     message: "you can cancel Only your orders....."
              })
       }

       await OrderDetails.findOneAndUpdate(
              { _id: OrderId, },
              {
                     $set: { "status": "Cancel", },
              },
              { returnDocument: "after" }
       );

       // for real time updates
       const io = req.app.get("io");
       const room = String(restaurantId)

       io.to(room).emit("cancel-Order", {
              sessionId: order.sessionId,
              orderId: OrderId,
              message: "Order Cancel By Customer...."
       });

       return res.json({
               OrderId,
              success: true,
              message: "Order cancel Succefully....."
       })
}

async function handleupdateOrderByCustomer(req, res) {
       const { OrderId } = req.params;
       const { ordersDetails } = req.body;
       const { customerId, restaurantId, sessionId } = req.customerDetails
       const order = await OrderDetails.findById(OrderId);

       if (!order) {
              return res.json({
                     success: false,
                     message: "Order not found"
              });
       }

       if (customerId !== order.customerId.toString()) {
              return res.json({
                     success: false,
                     message: "you can Edit Only your orders....."
              })
       }
       if (order.status !== "Pending") {
              return res.json({
                     success: false,
                     message: "Order is already accepted by kitchen. Contact the restaurant staff or admin."
              });
       }

       ordersDetails.forEach((updatedItem) => {
              const item = order.orders.find(
                     (orderItem) => orderItem._id.toString() === updatedItem.id.toString()
              );

              if (item) {
                     item.quantity = updatedItem.quantity;
              }
       });

       // Calculate updated total amount
       const totalAmount = order.orders.reduce((total, item) => {
              return total + (item.price * item.quantity);
       }, 0);

       order.save()

       // for real time updates
       const io = req.app.get("io");
       const room = String(restaurantId)

       io.to(room).emit("update-Order", {
              sessionId: sessionId,
              orderId: OrderId,
              updateItem: ordersDetails,
              totalAmount,
              message: "Order Details updated successfully"
       });

       return res.json({
              order, OrderId, ordersDetails,
              success: true,
              message: "Order Update Succefully....."
       })
}

async function handleCustomerReceive(req, res) {
       const { OrderId } = req.params;
       const { customerReceived } = req.body;
       const { restaurantId, sessionId } = req.customerDetails
       if (!OrderId) {
              return res.json({
                     success: false,
                     message: "OrderId not found...."
              });
       }

       const isOrderExist = await OrderDetails.findById(OrderId)

       if (!isOrderExist) {
              return res.json({
                     success: false,
                     message: "Order not found...."
              });
       }

       customerReceived ?
              (isOrderExist.customerReceived = "Yes") :
              (
                     isOrderExist.customerReceived = "NotYet",
                     isOrderExist.status = "Ready"
              )
       isOrderExist.save();

       // for real time updates
       const io = req.app.get("io");
       if (!customerReceived) {
              const room = String(restaurantId);

              io.to(room).emit("customer-not-received", {
                     sessionId,
                     orderId: OrderId,
                     tableNumber: isOrderExist.tableNumber,
                     customerName: isOrderExist.customerName,
                     status: isOrderExist.status,
                     message: `${isOrderExist.customerName} has not received their order at table ${isOrderExist.tableNumber}.`
              });
       }

       return res.json({
              status: isOrderExist.status,
              customerReceived: isOrderExist.customerReceived,
              success: true,
              message: "request Succefully...."
       })
}

module.exports = {
       handleCreateOrder,
       handleGetAllSessionOrders,
       handleCancelOrderByCustomer,
       handleupdateOrderByCustomer,
       handleCustomerReceive
}