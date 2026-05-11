const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

const PHONE_REGEX = /^[6-9]\d{9}$/;

function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

function isValidPhone(phone) {
  return PHONE_REGEX.test(phone);
}

function generateOrderCode() {
  const now = new Date();
  const date = now.toISOString().slice(2, 10).replace(/-/g, "");
  const time = [
    now.getHours(),
    now.getMinutes(),
    now.getSeconds()
  ].map(part => String(part).padStart(2, "0")).join("");
  const random = Math.floor(100 + Math.random() * 900);

  return `CP-${date}-${time}-${random}`;
}

function getOrderPhone(order) {
  const rawPhone =
    order.customerPhone ||
    order.phone ||
    order.address?.phone ||
    (!String(order.user || "").includes("@") ? order.user : "");

  return normalizePhone(rawPhone);
}

router.post("/order", async (req, res) => {
  try {
    const orderData = { ...req.body };
    const phone = getOrderPhone(orderData);

    if (phone && !isValidPhone(phone)) {
      return res.status(400).json({ success: false, error: "Enter a valid 10-digit Indian mobile number" });
    }

    if (phone) {
      orderData.user = phone;
      orderData.phone = phone;
      orderData.customerPhone = phone;
    }

    if (!orderData.orderCode) orderData.orderCode = generateOrderCode();

    const newOrder = new Order(orderData);
    await newOrder.save();

    res.json({ success: true, orderCode: newOrder.orderCode, orderId: newOrder._id });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/orders/:identifier", async (req, res) => {
  try {
    const identifier = req.params.identifier;
    const phone = normalizePhone(identifier);
    const query = isValidPhone(phone)
      ? {
          $or: [
            { customerPhone: phone },
            { phone },
            { user: phone },
            { "address.phone": phone }
          ]
        }
      : { user: identifier };

    const orders = await Order.find(query).sort({ _id: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/all-orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ _id: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.put("/orders/:id", async (req, res) => {
  try {
    const { status } = req.body;

    await Order.findByIdAndUpdate(req.params.id, { status });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
