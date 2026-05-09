const fs = require("fs").promises;
const path = require("path");
const dataPath = path.resolve(__dirname, "../data/courses.json");

async function load() {
  try {
    const content = await fs.readFile(dataPath, "utf8");
    return JSON.parse(content);
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.mkdir(path.dirname(dataPath), { recursive: true });
      await fs.writeFile(dataPath, JSON.stringify([]), "utf8");
      return [];
    }
    throw err;
  }
}

async function save(data) {
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2), "utf8");
}

module.exports = { load, save };