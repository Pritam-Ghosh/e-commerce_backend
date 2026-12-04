
const express = require("express");
const PaymentRouter = express.Router();

const {
  handleCreateRazorpayOrder,
  handleVerifyPayment,
  handleGetOrderDetails,
} = require("../controller/PaymentController");

const {
  handleProtectedRoute,
} = require("../middleware/AuthMiddleware");

PaymentRouter.use(handleProtectedRoute);

PaymentRouter.post("/create-order", handleCreateRazorpayOrder);
PaymentRouter.post("/verify-payment", handleVerifyPayment);
PaymentRouter.get("/orders/:orderId", handleGetOrderDetails);
module.exports = { PaymentRouter };
