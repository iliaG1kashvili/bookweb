const express = require("express");
const router = express.Router();
const auth = require("../../middleware/auth");
const usersController = require("./users.controller");

// Get logged-in user info
router.get("/me", auth, usersController.getMe);

module.exports = router;
