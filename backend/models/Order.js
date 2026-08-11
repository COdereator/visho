import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
    id: String,
    name: String,
    price: Number,
    qty: Number,
    size: String,
    custom: Boolean,
    image: String,
});

const orderSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        landmark: String,
        note: String,
        items: { type: [orderItemSchema], required: true },
        paymentMethod: { type: String, enum: ["COD", "online"], default: "COD" },
        status: { type: String, enum: ["pending", "cod", "paid"], default: "pending" },
        total: { type: Number, required: true },
        razorpayOrderId: String,
        razorpayPaymentId: String,
        razorpaySignature: String,
    },
    { timestamps: true }
);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
