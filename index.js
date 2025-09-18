import express from "express";
import path from "path";
import bodyParser from "body-parser";
import session from "express-session";

const app = express();
const port = 3000;

app.use(express.static("public"));

// middleware
app.use(bodyParser.urlencoded({ extended: true }));

// session middleware
app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true,
  })
);

const plants = [
  { id: 1, name: "Aloe Vera", price: 200, image: "/images/aloe.jpg" },
  { id: 2, name: "Tulsi", price: 150, image: "/images/tulsi.jpg" },
  { id: 3, name: "Snake Plant", price: 300, image: "/images/snakeplant.jpg" },
  { id: 1, name: "Aloe Vera", price: 200, image: "/images/moneyplant.jpg" },
  { id: 2, name: "Tulsi", price: 150, image: "/images/rose.jpg" },
  { id: 3, name: "Snake Plant", price: 300, image: "/images/lilly.jpg" },
];

// home page
app.get("/", (req, res) => {
  res.render("index.ejs", { plants });
});

//about
app.get("/about",(req,res)=>{
  const user = req.session.user || {};
  res.render("about.ejs",{ user });
});

// add to cart
app.post("/add-to-cart", (req, res) => {
  const plantID = parseInt(req.body.plantId);
  const plant = plants.find((p) => p.id === plantID);

  if (!req.session.cart) {
    req.session.cart = [];
  }

  const existingItem = req.session.cart.find((item) => item.id === plantID);
  if (existingItem) {
    existingItem.qty++;
  } else {
    req.session.cart.push({ ...plant, qty: 1 });
  }

  res.redirect("/cart"); // ✅ only one response
});

// cart page
app.get("/cart", (req, res) => {
  const cart = req.session.cart || [];
  res.render("cart.ejs", { cart });
});

// place order
app.post("/place-order", (req, res) => {
  const cart = req.session.cart || [];

  if (!req.session.orders) req.session.orders = [];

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

  req.session.cart = []; // clear cart after ordering
  res.redirect("/orders");
});

app.post("/save-details",(req,res)=>{
  const { phone,address,email }= req.body;
  req.session.user = { phone,address,email};
  res.redirect("/about");
});

// orders page
app.get("/orders", (req, res) => {
  const orders = req.session.orders || [];
  res.render("orders.ejs", { orders });
});

app.listen(port, () => {
  console.log(` 🌿 server running at http://localhost:${port}`);
});
