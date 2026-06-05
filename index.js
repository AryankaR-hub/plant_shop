import express from "express";
import session from "express-session";

const app = express();
const port = process.env.PORT || 3000;

// Static files
app.use(express.static("public"));

// Middleware
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET || "mysecretkey",
    resave: false,
    saveUninitialized: true,
  })
);

// EJS setup
app.set("view engine", "ejs");
app.set("views", "./views");

// Plant data
const plants = [
  { id: 1, name: "Aloe Vera", price: 200, image: "/images/aloe.jpg" },
  { id: 2, name: "Tulsi", price: 150, image: "/images/tulsi.jpg" },
  { id: 3, name: "Snake Plant", price: 300, image: "/images/snakeplant.jpg" },
  { id: 4, name: "Money Plant", price: 250, image: "/images/moneyplant.jpg" },
  { id: 5, name: "Rose", price: 180, image: "/images/rose.jpg" },
  { id: 6, name: "Lilly", price: 220, image: "/images/lilly.jpg" },
];

// Home Page
app.get("/", (req, res) => {
  res.render("index.ejs", { plants });
});

// About Page
app.get("/about", (req, res) => {
  const user = req.session.user || {};
  res.render("about.ejs", { user });
});

// Save User Details
app.post("/save-details", (req, res) => {
  const { phone, address, email } = req.body;

  req.session.user = {
    phone,
    address,
    email,
  };

  res.redirect("/about");
});

// Add to Cart
app.post("/add-to-cart", (req, res) => {
  const plantID = parseInt(req.body.plantId);

  const plant = plants.find((p) => p.id === plantID);

  if (!plant) {
    return res.redirect("/");
  }

  if (!req.session.cart) {
    req.session.cart = [];
  }

  const existingItem = req.session.cart.find(
    (item) => item.id === plantID
  );

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    req.session.cart.push({
      ...plant,
      qty: 1,
    });
  }

  res.redirect("/cart");
});

// Cart Page
app.get("/cart", (req, res) => {
  const cart = req.session.cart || [];
  res.render("cart.ejs", { cart });
});

// Place Order
app.post("/place-order", (req, res) => {
  const cart = req.session.cart || [];

  if (!req.session.orders) {
    req.session.orders = [];
  }

  const orderDate = new Date().toLocaleDateString();

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 3);

  const deliveryDateStr = deliveryDate.toLocaleDateString();

  cart.forEach((plant) => {
    req.session.orders.push({
      name: plant.name,
      price: plant.price,
      qty: plant.qty,
      orderDate,
      deliveryDate: deliveryDateStr,
    });
  });

  req.session.cart = [];

  res.redirect("/orders");
});

// Orders Page
app.get("/orders", (req, res) => {
  const orders = req.session.orders || [];
  res.render("orders.ejs", { orders });
});

// Start Server
app.listen(port, () => {
  console.log(`🌿 Server running on port ${port}`);
});
