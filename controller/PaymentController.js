
const crypto = require("crypto");

const razorpay = require("../config/razorpay");
const { CartModel } = require("../model/CartModel");
const { OrderModel } = require("../model/OrderModel");

// ============================================
// CREATE RAZORPAY ORDER
// POST /api/payment/create-order
// ============================================

const handleCreateRazorpayOrder = async (req, res) => {
  try {
    const userId = req.userId;
    const { shippingAddress } = req.body;

    // 1. Validate shipping address
    const requiredFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    for (const field of requiredFields) {
      if (
        !shippingAddress?.[field] ||
        !String(shippingAddress[field]).trim()
      ) {
        return res.status(400).json({
          status: "failure",
          message: `${field} is required`,
        });
      }
    }

    // 2. Fetch user's cart
    const cart = await CartModel.findOne({
      user: userId,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        status: "failure",
        message: "Your cart is empty",
      });
    }

    // 3. Validate products and create order snapshots
    const orderItems = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product || !product.isActive) {
        return res.status(400).json({
          status: "failure",
          message: "A product in your cart is unavailable",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > product.stock
      ) {
        return res.status(400).json({
          status: "failure",
          message: `${product.name} has insufficient stock`,
        });
      }

      // Convert rupees into integer paise
      const priceInPaise = Math.round(product.price * 100);

      if (
        !Number.isSafeInteger(priceInPaise) ||
        priceInPaise <= 0
      ) {
        return res.status(400).json({
          status: "failure",
          message: `Invalid price for ${product.name}`,
        });
      }

      subtotal += priceInPaise * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0]?.url || "",
        price: priceInPaise,
        quantity: item.quantity,
      });
    }

    // 4. Calculate final amount
    const shippingFee = 0;
    const totalAmount = subtotal + shippingFee;

    if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        status: "failure",
        message: "Invalid order amount",
      });
    }

    // 5. Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: totalAmount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // 6. Save pending order in MongoDB
    const newOrder = await OrderModel.create({
      user: userId,
      items: orderItems,

      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        pincode: shippingAddress.pincode.trim(),
      },

      subtotal,
      shippingFee,
      totalAmount,
      currency: "INR",

      payment: {
        provider: "razorpay",
        razorpayOrderId: razorpayOrder.id,
        status: "pending",
      },

      orderStatus: "pending",
    });

    return res.status(201).json({
      status: "success",
      message: "Payment order created successfully",
      order: razorpayOrder,
      orderId: newOrder._id,
      key: process.env.RAZORPAY_PUBLIC_KEY,
    });

  } catch (err) {
    console.error("Create Razorpay Order Error:", err);

    return res.status(500).json({
      status: "failure",
      message: "Unable to create payment order",
    });
  }
};



const handleVerifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // 1. Validate request
    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        status: "failure",
        message: "Payment verification details are required",
      });
    }

    // 2. Find the order belonging to the logged-in user
    const order = await OrderModel.findOne({
      _id: orderId,
      user: req.userId,
      "payment.razorpayOrderId": razorpay_order_id,
    });

    if (!order) {
      return res.status(404).json({
        status: "failure",
        message: "Order not found",
      });
    }

    // 3. Handle already verified payment
    if (order.payment.status === "paid") {
      return res.status(200).json({
        status: "success",
        message: "Payment already verified",
        orderId: order._id,
      });
    }

    // 4. Generate expected signature
    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_PRIVATE_KEY
      )
      .update(
        `${razorpay_order_id}|${razorpay_payment_id}`
      )
      .digest("hex");

    // 5. Compare signatures safely
    const signatureBuffer = Buffer.from(
      generatedSignature,
      "hex"
    );

    const receivedBuffer = Buffer.from(
      razorpay_signature,
      "hex"
    );

    const isSignatureValid =
      signatureBuffer.length === receivedBuffer.length &&
      signatureBuffer.length > 0 &&
      crypto.timingSafeEqual(
        signatureBuffer,
        receivedBuffer
      );

    if (!isSignatureValid) {
      return res.status(400).json({
        status: "failure",
        message: "Invalid payment signature",
      });
    }

    // 6. Fetch payment directly from Razorpay
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== order.totalAmount ||
      payment.currency !== order.currency
    ) {
      return res.status(400).json({
        status: "failure",
        message: "Payment details do not match the order",
      });
    }

    // 7. Only captured payments count as paid
    if (payment.status !== "captured") {
      return res.status(409).json({
        status: "failure",
        message: "Payment has not been captured yet",
      });
    }

    // 8. Update order payment status
    order.payment.razorpayPaymentId = razorpay_payment_id;
    order.payment.status = "paid";
    order.payment.verifiedAt = new Date();
    order.orderStatus = "confirmed";

    await order.save();

    // 9. Clear customer's cart after successful payment
    const cart = await CartModel.findOne({
      user: req.userId,
    });

    if (cart) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({
      status: "success",
      message: "Payment verified successfully",
      orderId: order._id,
    });

  } catch (err) {
    console.error("Payment Verification Error:", err);

    return res.status(500).json({
      status: "failure",
      message: "Payment verification failed",
    });
  }
};



const handleGetOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await OrderModel.findOne({
      _id: orderId,
      user: req.userId,
    }).select("-__v");

    if (!order) {
      return res.status(404).json({
        status: "failure",
        message: "Order not found",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Order details fetched successfully",
      order,
    });
  } catch (err) {
    console.error("Get Order Details Error:", err);

    return res.status(500).json({
      status: "failure",
      message: "Unable to fetch order details",
    });
  }
};


module.exports = {
  handleCreateRazorpayOrder,
  handleVerifyPayment,
  handleGetOrderDetails
};
