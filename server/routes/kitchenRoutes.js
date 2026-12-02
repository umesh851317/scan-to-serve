const express = require("express");
const { GetAllOrders, handleUpdateOrderStatus, handleRequestForserved } = require("../controllers/kitchen");

const kitchenRoutes = express.Router();

kitchenRoutes.get("/", GetAllOrders)
kitchenRoutes.get("/:orderId", handleRequestForserved)
kitchenRoutes.patch("/:orderId", handleUpdateOrderStatus)
module.exports = kitchenRoutes 