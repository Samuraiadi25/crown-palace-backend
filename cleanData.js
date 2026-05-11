const mongoose = require("mongoose");
const Menu = require("./models/Menu");

mongoose.connect("mongodb+srv://SamuraiAdi:Aditya2511@cluster0.qt1vdvp.mongodb.net/?appName=Cluster0")
.then(async () => {
  console.log("Connected");

  const items = await Menu.find();

  for (let item of items) {

    // -------- PRICE FIX --------
    if (typeof item.price === "string") {
      if (item.price.includes("/")) {
        const [half, full] = item.price.split("/").map(Number);
        item.price = null;
        item.priceOptions = { half, full };
      } 
      else if (item.price.toUpperCase() === "APS") {
        item.price = null;
        item.priceOptions = { label: "APS" };
      }
    } else {
      item.priceOptions = null;
    }

    // -------- CATEGORY FIX --------
    if (item.category.includes("Veg")) {
      item.type = "veg";
    } else if (item.category.includes("Non-Veg")) {
      item.type = "non-veg";
    }

    // Normalize category
    if (item.category.includes("Starter")) {
      item.subcategory = item.category;
      item.category = "Starters";
    } 
    else if (item.category.includes("Tandoor")) {
      item.subcategory = item.category.includes("Veg") ? "Veg" : "Non-Veg";
      item.category = "Tandoor";
    }

    // -------- DEFAULT FLAGS --------
    if (item.bestseller === undefined) item.bestseller = false;
    if (item.spicy === undefined) item.spicy = false;
    if (item.special === undefined) item.special = false;

    await item.save();
  }

  console.log("Data cleaned successfully");
  process.exit();
})
.catch(err => console.log(err));