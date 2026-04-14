// server/src/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./modules/auth/auth.routes");
const booksRoutes = require("./modules/books/books.routes");
const usersRouter = require("./modules/users/users.routes");

const app = express();

// ✅ Explicit CORS
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true, 
}));

// ✅ Handle preflight requests
app.options("*", cors());

// ✅ Parse JSON & URL-encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Serve static files (if needed)
app.use("/books", express.static("public/books"));

//users routes
app.use("/api/users", usersRouter);

//chat routes
app.use("/api/chats", require("./modules/chats/chats.routes"));

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/books", booksRoutes);

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
