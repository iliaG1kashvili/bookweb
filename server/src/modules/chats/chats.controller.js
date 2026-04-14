const chatService = require("./chats.service");
const asyncHandler = require("../../utils/asyncHandler");

/* =========================
   CREATE CHAT
========================= */
exports.createChat = async (req, res) => {
  try {
    const { user2Id, bookId } = req.body;
    const user1Id = req.user.id;

    const chat = await chatService.createChat(user1Id, user2Id, bookId);
    res.status(201).json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   GET USER CHATS
========================= */
exports.getUserChats = async (req, res) => {
  try {
    const chats = await chatService.getUserChats(req.user.id);
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   GET CHAT BY ID
========================= */
exports.getChat = async (req, res) => {
  try {
    const chat = await chatService.getChatById(req.params.id);
    if (!chat) return res.status(404).json({ message: "Chat not found" });
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   SEND MESSAGE  ✅ THIS IS THE BUGGY ONE
========================= */
exports.sendMessage = async (req, res) => {
  try {
    const chatId = req.params.id;
    const senderId = req.user.id;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const updatedChat = await chatService.addMessage(
      chatId,
      senderId,
      text
    );

    res.json(updatedChat);
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ message: err.message });
  }
};



exports.confirmDeal = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const chatId = req.params.id;

  const updatedChat = await chatsService.confirmDeal(chatId, userId);

  res.json(updatedChat);
});