const asyncHandler = require("../../utils/asyncHandler");
const booksService = require("./books.service");
const jsonDb = require("../../utils/jsonDb");

// GET all books
exports.getAllBooks = asyncHandler(async (req, res) => {
  const books = await booksService.getAllBooks();

  const result = books.map((b) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    owner: b.owner,
    condition: b.condition ?? "Used - Good", // default if missing
    price: b.price ?? 1,                     // default 1 coin
    image: b.image || "/placeholder-book.png",
    isAvailable: b.isAvailable ?? true,     // default true
  }));

  res.json(result);
});

// GET public stats for landing page
exports.getStats = asyncHandler(async (req, res) => {
  const books = await jsonDb.read("books") || [];
  const users = await jsonDb.read("users") || [];

  const totalBooks = books.length;
  const totalUsers = users.length;
  const moneySaved = totalBooks * totalUsers * totalBooks; // as requested: books * users * books uploaded

  res.json({
    totalBooks,
    totalUsers,
    moneySaved,
  });
});

// GET book by ID
exports.getBookById = asyncHandler(async (req, res) => {
  const book = await booksService.getBookById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});

// UPLOAD BOOK
exports.uploadBook = asyncHandler(async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const { title, description, condition, price } = req.body;

  if (!title || !description || !req.file || !condition || !price) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const newBook = await booksService.createBook({
    title,
    description,
    condition,
    price: Number(price),
    image: `/books/${req.file.filename}`,
    owner: req.user.username,
    userId: req.user.id,
    isAvailable: true,
    createdAt: new Date().toISOString(),
  });

  res.status(201).json(newBook);
});

// BUY BOOK
exports.buyBook = asyncHandler(async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const bookId = req.params.id;
  const userId = req.user.id;

  // Call service to handle atomic coin blocking, chat creation, and book update
  const book = await booksService.buyBook(bookId, userId);

  res.json({ message: "Book purchased successfully", book });
});

// GET logged-in user's books
exports.getMyBooks = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const books = await booksService.getBooksByUser(userId);
  res.json(books);
});
