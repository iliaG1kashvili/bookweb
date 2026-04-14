const express = require("express");
const router = express.Router();
const chatController = require("./chats.controller");
const auth = require("../../middleware/auth");

// Protected chat routes
// router.post("/", auth, chatController.createChat);
router.get("/", auth, chatController.getUserChats);
router.get("/:id", auth, chatController.getChat);
router.post("/:id/message", auth, chatController.sendMessage);
router.post("/:id/confirm", auth, chatController.confirmDeal);


module.exports = router;
