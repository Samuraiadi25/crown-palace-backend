const express = require("express");
const router = express.Router();
const Menu = require("../models/Menu");

// Add menu item
router.post("/", async (req, res) => {
  try {
    const item = new Menu(req.body);
    await item.save();
    res.send(item);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Get all menu items
router.get("/", async (req, res) => {
  try {
    const items = await Menu.find();
    res.send(items);
  } catch (err) {
    res.status(500).send(err);
  }
});

module.exports = router;