const jsonDb = require("../../utils/jsonDb");

exports.getMe = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const users = await jsonDb.read("users");
  const user = users.find(u => u.id === req.user.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  // Return only safe fields
  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    coins: user.coins || 0,
  });
};
