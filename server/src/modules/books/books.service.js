const jsonDb = require("../../utils/jsonDb");
const crypto = require("crypto");
const chatService = require("../chats/chats.service");

/* =========================
   GET ALL BOOKS
========================= */
exports.getAllBooks = async () => {
  return await jsonDb.read("books");
};

/* =========================
   GET BOOK BY ID
========================= */
exports.getBookById = async (id) => {
  const books = await jsonDb.read("books");
  return books.find(book => book.id === Number(id));
};

/* =========================
   CREATE BOOK (UPLOAD) WITH DAILY LIMIT
========================= */

exports.createBook = async ({ title, description, image, author, userId, auctionEndTime, condition, price }) => {
  const books = await jsonDb.read("books");

  const today = new Date().toISOString().slice(0, 10);
  const uploadsToday = books.filter(b => b.userId === userId && b.createdAt?.startsWith(today)).length;
  if (uploadsToday >= 5) throw new Error("Daily upload limit reached");

  const newId = crypto.randomUUID();

  const newBook = {
    id: newId,
    title,
    description,
    condition,
    price: Number(price),
    owner: userId,
    userId,
    isAvailable: true,
    buyerId: null,
    chatId: null,
    image,
    auctionEndTime: auctionEndTime || null,
    author: author || "Unknown",
    createdAt: new Date().toISOString(),
  };

  books.push(newBook);
  await jsonDb.write("books", books);

  const users = await jsonDb.read("users");
  const user = users.find(u => u.id === userId);
  if (user) {
    user.uploadedBooks = user.uploadedBooks || [];
    user.uploadedBooks.push(newId);
    await jsonDb.write("users", users);
  }

  return newBook;
};

/* =========================
   PLACE BID
========================= */
exports.placeBid = async (bookId, userId, amount) => {
  amount = Number(amount);

  if (Number.isNaN(amount) || amount <= 0) {
    throw new Error("Invalid bid amount");
  }

  const books = await jsonDb.read("books");
  const users = await jsonDb.read("users");

  const book = books.find(b => b.id === Number(bookId));
  if (!book) throw new Error("Book not found");

  if (!book.auction || !book.auction.isActive) {
    throw new Error("Auction not active");
  }

  // 🚫 OWNER CANNOT BID OWN BOOK
  if (book.userId === userId) {
    throw new Error("You cannot bid on your own book");
  }

  // 🚫 NO DOUBLE BID IN A ROW
  if (book.auction.highestBidder === userId) {
    throw new Error("You already placed the last bid");
  }

  if (amount <= book.auction.currentBid) {
    throw new Error("Bid too low");
  }

  const bidder = users.find(u => u.id === userId);
  if (!bidder) throw new Error("User not found");

  if (bidder.coins < amount) {
    throw new Error("Not enough coins");
  }

  // Refund previous bidder
  if (book.auction.highestBidder) {
    const prevUser = users.find(u => u.id === book.auction.highestBidder);
    if (prevUser) {
      prevUser.coins += book.auction.currentBid;
    }
  }

  // Deduct coins
  bidder.coins -= amount;

  book.auction.currentBid = amount;
  book.auction.highestBidder = userId;
  book.auction.updatedAt = new Date().toISOString();

  await jsonDb.write("users", users);
  await jsonDb.write("books", books);

  return book;
};


//buing api insted of auction 


exports.buyBook = async (bookId, buyerId) => {
  const books = await jsonDb.read("books");
  const users = await jsonDb.read("users");

  const book = books.find(b => b.id === bookId);
  if (!book) throw new Error("Book not found");
  if (!book.isAvailable) throw new Error("Book already sold");

  const buyer = users.find(u => u.id === buyerId);
  const seller = users.find(u => u.id === book.userId);

  if (!buyer || !seller) throw new Error("User not found");
  if (buyer.coins < book.price) throw new Error("Not enough coins");

  /* 💰 transfer coins */
  buyer.coins -= book.price;
  seller.coins += book.price;

  /* 📕 mark book sold */
  book.isAvailable = false;
  book.buyerId = buyerId;

  /* 💬 create or reuse chat */
  const chat = await chatService.createChatIfNotExists({
    buyerId,
    sellerId: seller.id,
    bookId: book.id,
  });

  book.chatId = chat.id;

  await jsonDb.write("books", books);
  await jsonDb.write("users", users);

  return {
    message: "Book purchased successfully",
    chatId: chat.id,
  };
};




exports.getBooksByUser = async (userId) => {
  const books = await jsonDb.read("books");
  return books
    .filter(b => b.userId === userId)
    .map(b => ({
      ...b,
      author: b.author || "Unknown",
      owner: b.owner || userId, // optionally resolve username from users.json
    }));
};
