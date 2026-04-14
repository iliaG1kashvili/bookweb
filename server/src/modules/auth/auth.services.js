const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const usersFile = path.join(__dirname, "../../data/users.json");
const JWT_SECRET = process.env.JWT_SECRET //|| "your_secret_key";

const readUsers = () => {
  if (!fs.existsSync(usersFile)) return [];
  return JSON.parse(fs.readFileSync(usersFile));
};

const saveUsers = (users) => {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
};

// Register
const registerUser = async ({ username, email, password }) => {
  const users = readUsers();

  const exists = users.find(
    u => u.username === username || u.email === email
  );
  if (exists) throw new Error("Username or email already exists");

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    id: users.length > 0
      ? Math.max(...users.map(u => u.id)) + 1
      : 1,
    username,
    email,
    password: hashedPassword,
    role: "user",
    coins: 1, // 🔥 starting coins
    joined: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  const token = jwt.sign(
    { id: newUser.id, role: newUser.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  // ❌ never send password
  const { password: _, ...safeUser } = newUser;

  return { user: safeUser, token };
};

// Login
const loginUser = async ({ identifier, password }) => {
  const users = readUsers();

  // Support legacy records that only have "name" instead of username
  const user = users.find(
    u =>
      u.username === identifier ||
      u.email === identifier ||
      u.name === identifier
  );
  if (!user) throw new Error("User not found");

  const isHashed = typeof user.password === "string" && user.password.startsWith("$2");
  const valid = isHashed
    ? await bcrypt.compare(password, user.password)
    : user.password === password; // legacy plain-text fallback

  if (!valid) throw new Error("Invalid password");

  const token = jwt.sign(
    { id: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  const { password: _, ...safeUser } = user;

  return { user: safeUser, token };
};

module.exports = { registerUser, loginUser };
