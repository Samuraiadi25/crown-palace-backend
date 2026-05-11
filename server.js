const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api", orderRoutes);

mongoose.connect("mongodb+srv://SamuraiAdi:Aditya2511@cluster0.qt1vdvp.mongodb.net/?appName=Cluster0")
.then(() => console.log("DB Connected"))
.catch(err => console.log(err));

app.use("/api/menu", require("./routes/menuRoutes"));

app.get("/", (req, res) => {
  res.send("Backend Running");
});

app.listen(5000, () => {
  console.log("Server started on port 5000");
});
