const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderCode: {
    type: String,
    index: true
  },
  user: String,
  phone: String,
  customerPhone: String,
  customerName: String,
  items: Array,
  orderType: String,

  // ✅ DELIVERY
  address: {
    line1: String,
    pincode: String,
    phone: String
  },

  // ✅ DELIVERY + PICKUP TIME
  scheduleTime: String,

  // ✅ RESERVATION (REPLACES DINE-IN)
  reservation: {
    date: String,
    time: String,
    guests: Number
  },

  status: {
    type: String,
    default: "Pending"
  },

  total: String,
  date: String,
  time: String
});

module.exports = mongoose.model("Order", orderSchema);
