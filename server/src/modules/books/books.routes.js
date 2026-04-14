const express = require("express");
const router = express.Router();
const booksController = require("./books.controller");
const auth = require("../../middleware/auth");
const upload = require("../../middleware/multer");

// Public routes
router.get("/", booksController.getAllBooks);        // all books
router.get("/stats", booksController.getStats);      // landing page stats

router.get("/mybooks", auth, booksController.getMyBooks);

router.get("/:id", booksController.getBookById);     // single book

// Protected routes

router.post("/", auth, upload.single("image"), booksController.uploadBook);
router.post("/:id/buy", auth, booksController.buyBook); // new buy route

module.exports = router;
