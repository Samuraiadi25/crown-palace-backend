const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  name: String,
  price: Number,
  priceOptions: Object,
  category: String,
  subcategory: String,
  type: String,
  bestseller: Boolean,
  spicy: Boolean,
  special: Boolean
});

module.exports = mongoose.model("Menu", menuSchema);