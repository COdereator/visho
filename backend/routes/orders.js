import express from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import Order from "../models/Order.js";

const router = express.Router();

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

const razorpayClient = razorpayKeyId && razorpayKeySecret
    ? new Razorpay({ key_id: razorpayKeyId, key_secret: razorpayKeySecret })
    : null;

router.post("/", async (req, res, next) => {
    try {
        const {
            fullName,
            phone,
            address,
            city,
            state,
            pincode,
            landmark,
            note,
            items,
            paymentMethod,
            total,
        } = req.body;

        if (!fullName || !phone || !address || !city || !state || !pincode || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: "Missing required order fields" });
        }

        // For online payments, do NOT persist the order yet. Create a Razorpay order
        // and return its details to the client. The client will submit verification
        // and the server will create the Order only after successful payment.
        if (paymentMethod === "online") {
            if (!razorpayClient) {
                return res.status(500).json({ error: "Razorpay is not configured on the server." });
            }

            const razorpayOrder = await razorpayClient.orders.create({
                amount: Math.round(total * 100),
                currency: "INR",
                receipt: `pressed_receipt_${Date.now()}`,
                payment_capture: 1,
            });

            return res.status(201).json({
                razorpay: {
                    orderId: razorpayOrder.id,
                    amount: razorpayOrder.amount,
                    currency: razorpayOrder.currency,
                },
            });
        }

        // Cash on Delivery: persist immediately
        const newOrder = new Order({
            fullName,
            phone,
            address,
            city,
            state,
            pincode,
            landmark,
            note,
            items,
            paymentMethod,
            total,
            status: "cod",
        });

        await newOrder.save();
        return res.status(201).json({ order: newOrder });
    } catch (error) {
        next(error);
    }
});

router.get("/", async (req, res, next) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json({ orders });
    } catch (error) {
        next(error);
    }
});

// Verify Razorpay payment and create the order in DB only after successful
// signature verification. The client should send the full order payload along
// with Razorpay payment info.
router.post("/verify", async (req, res, next) => {
    try {
        const { order: orderPayload, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

        if (!orderPayload || !razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
            return res.status(400).json({ error: "Missing verification or order payload" });
        }

        const expectedSignature = crypto
            .createHmac("sha256", razorpayKeySecret || "")
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest("hex");

        if (expectedSignature !== razorpaySignature) {
            return res.status(400).json({ error: "Invalid Razorpay signature" });
        }

        const newOrder = new Order({
            fullName: orderPayload.fullName,
            phone: orderPayload.phone,
            address: orderPayload.address,
            city: orderPayload.city,
            state: orderPayload.state,
            pincode: orderPayload.pincode,
            landmark: orderPayload.landmark,
            note: orderPayload.note,
            items: orderPayload.items,
            paymentMethod: "online",
            total: orderPayload.total,
            status: "paid",
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
        });

        await newOrder.save();

        res.json({ order: newOrder });
    } catch (error) {
        next(error);
    }
});

export default router;
