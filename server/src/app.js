const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

// Railway runs behind a proxy; needed for correct client IPs (rate limiting)
app.set("trust proxy", 1);

// ==========================================
// ROUTES
// ==========================================

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const addressRoutes = require("./routes/addressRoutes");
const passwordResetRoutes = require("./routes/passwordResetRoutes");
const productImageRoutes = require("./routes/productImageRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const couponRoutes = require("./routes/couponRoutes");
const shippingRoutes = require("./routes/shippingRoutes");
const userRoutes = require("./routes/userRoutes");
const bestSellerRoutes = require("./routes/bestsellerRoutes");

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.warn(
        "CORS blocked origin:",
        origin,
        "| allowed:",
        allowedOrigins,
      );
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// Request body limits
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts. Please try again later.",
  },
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    message: "CodeAlpha Ecommerce API is running",
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use(
  ["/api/auth/login", "/api/auth/register", "/api/auth/password"],
  authLimiter,
);
app.use("/api/auth/password", passwordResetRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/product-images", productImageRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/best-sellers", bestSellerRoutes);

// ==========================================
// UNKNOWN ROUTE HANDLER
// ==========================================

app.use("/api", (req, res) => {
  return res.status(404).json({
    message: "API endpoint not found",
  });
});

// ==========================================
// ERROR HANDLING
// ==========================================

// Invalid JSON and oversized request handling
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON format",
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large",
    });
  }

  next(err);
});

// General error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error("Application error:", err);

  const statusCode = err.status || err.statusCode || 500;

  return res.status(statusCode).json({
    message: statusCode < 500 ? err.message : "Internal server error",
  });
});

module.exports = app;
