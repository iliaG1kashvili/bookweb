const jwt = require("jsonwebtoken");

// This middleware checks the Authorization header for a Bearer token
module.exports = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Invalid token" });

  try {
    const secret = process.env.JWT_SECRET; // || "secret"; // set your secret in .env
    const decoded = jwt.verify(token, secret);
    req.user = decoded; // attach decoded user info to request
    next();
  } catch (err) {
    console.log("JWT verification failed:", err.message);
    return res.status(401).json({ message: "Unauthorized" });
  }
};
