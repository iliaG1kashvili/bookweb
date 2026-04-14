const jsonDb = require("../../utils/jsonDb");
const crypto = require("crypto");

// Create a new chat
exports.createChat = async (user1Id, user2Id, bookId) => {
  const chats = await jsonDb.read("chats") || [];

  const chatId = crypto.randomUUID();
  const newChat = {
    id: chatId,
    users: [user1Id, user2Id],
    bookId,
    messages: [], // { senderId, text, timestamp }
    createdAt: new Date().toISOString(),
  };

  chats.push(newChat);
  await jsonDb.write("chats", chats);

  return newChat;
};

// Get all chats for a user
exports.getUserChats = async (userId) => {
  const chats = await jsonDb.read("chats") || [];
  return chats.filter(chat => chat.users.includes(userId));
};

// Add a message
exports.addMessage = async (chatId, senderId, text) => {
  const chats = await jsonDb.read("chats") || [];
  const chat = chats.find(c => c.id === chatId);
  if (!chat) throw new Error("Chat not found");

  chat.messages.push({
    senderId,
    text,
    timestamp: new Date().toISOString(),
  });

  await jsonDb.write("chats", chats);
  return chat;
};


// Get chat by id
exports.getChatById = async (chatId) => {
  const chats = await jsonDb.read("chats") || [];
  return chats.find(c => c.id === chatId);
};

exports.createChatIfNotExists = async ({ buyerId, sellerId, bookId }) => {
  const chats = await jsonDb.read("chats") || [];

  const existingChat = chats.find(
    c =>
      c.bookId === bookId &&
      c.users.includes(buyerId) &&
      c.users.includes(sellerId)
  );

  if (existingChat) return existingChat;

  const newChat = {
    id: crypto.randomUUID(),
    users: [buyerId, sellerId],
    bookId,
    messages: [],
    createdAt: new Date().toISOString(),
  };

  chats.push(newChat);
  await jsonDb.write("chats", chats);

  return newChat;
};


exports.confirmDeal = async (chatId, userId) => {
  const chats = await jsonDb.read("chats") || [];
  const books = await jsonDb.read("books") || [];
  const users = await jsonDb.read("users") || [];

  const chat = chats.find(c => c.id === chatId);
  if (!chat) throw new Error("Chat not found");

  chat.confirmation = chat.confirmation || {};
  chat.confirmation[userId] = true; // mark this user as confirmed

  // Check if both users confirmed
  const user1Confirmed = chat.confirmation[chat.users[0]];
  const user2Confirmed = chat.confirmation[chat.users[1]];

  if (user1Confirmed && user2Confirmed) {
    // Both confirmed → transfer coins
    const book = books.find(b => b.id === chat.bookId);
    if (!book) throw new Error("Book not found");

    const buyer = users.find(u => u.id === book.buyerId);
    const seller = users.find(u => u.id === book.userId);

    if (!buyer || !seller) throw new Error("User not found");

    seller.coins += book.price;
    buyer.blockedCoins -= book.price;

    book.isAvailable = false; // ensure book is marked sold
  }

  await jsonDb.write("chats", chats);
  await jsonDb.write("users", users);
  await jsonDb.write("books", books);

  return chat;
};
