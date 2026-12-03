
const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const authMiddleware = require("../middleware/authMiddleware");
const Kyc = require("../models/Kyc");
const Booking = require("../models/Booking");

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

router.get("/key", (req, res) => {
  const key = process.env.RAZORPAY_KEY_ID;

  if (!key) {
    return res.status(500).json({
      success: false,
      message: "Razorpay Key ID is not configured on server",
    });
  }

  return res.json({ success: true, key });
});

router.post("/create-order", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { amount } = req.body;
    const productId = String(req.body.productId || "").trim();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required.",
      });
    }

    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Razorpay configuration is missing on server.",
      });
    }

    const kyc = await Kyc.findOne({
      user: userId,
      productId,
      status: "verified",
    });

    if (!kyc) {
      return res.status(403).json({
        success: false,
        message: "KYC must be verified for this product before payment.",
      });
    }

    const options = {
      amount: Math.round(Number(amount) * 100),
      currency: "INR",
      receipt: `rentbazar_${Date.now()}`,
      notes: {
        userId: String(userId),
        productId,
      },
    };

    const order = await razorpay.orders.create(options);

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("CREATE RAZORPAY ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error?.error?.description || "Failed to create Razorpay order.",
    });
  }
});

router.post("/verify-payment", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      productId,
      productName,
      productImage,
      startDate,
      endDate,
      amount,
      bookingId,
    } = req.body;

    const normalizedProductId = String(productId || "").trim();

    if (
      !userId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !normalizedProductId ||
      !bookingId
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment and booking details are required.",
      });
    }

    const existingBooking = await Booking.findOne({
      paymentId: razorpay_payment_id,
    });

    if (existingBooking) {
      if (String(existingBooking.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: "This payment belongs to another user.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Booking already confirmed.",
        booking: existingBooking,
      });
    }

    const kyc = await Kyc.findOne({
      user: userId,
      productId: normalizedProductId,
      status: "verified",
    });

    if (!kyc) {
      return res.status(403).json({
        success: false,
        message: "Verified KYC for this product is required.",
      });
    }

    const order = await razorpay.orders.fetch(razorpay_order_id);

    if (
      !order ||
      String(order.notes?.userId) !== String(userId) ||
      String(order.notes?.productId) !== normalizedProductId
    ) {
      return res.status(403).json({
        success: false,
        message: "Order does not belong to this user or product.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      String(payment.order_id) !== String(razorpay_order_id) ||
      payment.status !== "captured" ||
      Number(payment.amount) !== Number(order.amount)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or payment details do not match.",
      });
    }

    if (
      !productName ||
      !startDate ||
      !endDate ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      Math.round(Number(amount) * 100) !== Number(order.amount)
    ) {
      return res.status(400).json({
        success: false,
        message: "Booking details do not match the payment order.",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid rental dates are required.",
      });
    }

    const booking = await Booking.create({
      user: userId,
      product: normalizedProductId,
      productName,
      productImage: productImage || "",
      startDate: start,
      endDate: end,
      amount: Number(amount),
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      bookingId,
      paymentStatus: "paid",
      status: "Confirmed",
    });

    return res.status(201).json({
      success: true,
      message: "Payment verified and booking confirmed.",
      booking,
    });
  } catch (error) {
    console.error("VERIFY PAYMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error?.error?.description || "Payment verification failed.",
    });
  }
});

module.exports = router;
