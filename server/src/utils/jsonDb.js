// src/utils/jsonDb.js
const fs = require("fs").promises;
const path = require("path");

const dbPath = path.join(__dirname, "..", "data"); // adjust if needed

async function read(fileName) {
  try {
    const data = await fs.readFile(`${dbPath}/${fileName}.json`, "utf8");
    return JSON.parse(data);
  } catch (err) {
    // If file doesn't exist, return empty object with proper structure
    if (fileName === "books") return [];
    if (fileName === "users") return [];
    return [];
  }
}

async function write(fileName, data) {
  await fs.writeFile(`${dbPath}/${fileName}.json`, JSON.stringify(data, null, 2));
}

module.exports = { read, write };
