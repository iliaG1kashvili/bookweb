// src/modules/auth/auth.controller.js
const { registerUser, loginUser } = require("./auth.services");

const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const { user, token } = await registerUser({ username, email, password });
    res.status(201).json({ user, token });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const { user, token } = await loginUser({ identifier, password });

    // ✅ Ensure JSON is always returned
    if (!user || !token) {
      return res.status(400).json({ message: "Login failed" });
    }

    res.status(200).json({ user, token });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { register, login };
