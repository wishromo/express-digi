import express from "express";
import { config } from "dotenv";
import logger from "./logger.js";
import morgan from "morgan";
config();

const app = express();
const PORT = process.env.PORT || 3000;
const morganFormat = ":method :url :status :response-time ms";
//use morgan for logging HTTP requests middleware
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        const logObject = {
          method: message.split(" ")[0],
          url: message.split(" ")[1],
          status: message.split(" ")[2],
          responseTime: message.split(" ")[3],
        };
        logger.info(JSON.stringify(logObject));
      },
    },
  })
);
// middleware FIRST
app.use(express.json());

let teaData = [];
let nextId = 1;

// home
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

// simple routes
app.get("/ice-tea", (req, res) => {
  res.send("what ice tea do you want?");
});

app.get("/coffee", (req, res) => {
  res.send("what coffee do you want?");
});

// ➕ add new tea
app.post("/tea", (req, res) => {
  const { name, price } = req.body;
  if (!name || !price) {
    return res.status(400).json({ message: "Name and price are required" });
  }

  const newTea = { id: nextId++, name, price };
  logger.info(`Adding new tea: ${JSON.stringify(newTea)}`);
  teaData.push(newTea);

  res.status(201).json(newTea);
});

// 📋 get all teas
app.get("/teadetails", (req, res) => {
  logger.warn("Fetching all tea details");
  logger.error("This is a sample error log for fetching tea details");
  res.status(200).json(teaData);
});

// 🔍 get tea by name (KEEP THIS ABOVE :id)
app.get("/teadetails/name/:name", (req, res) => {
  const tea = teaData.find((t) => t.name === req.params.name);

  if (!tea) {
    return res.status(404).json({ message: "Tea not found" });
  }

  res.status(200).json(tea);
});

// 🔍 get tea by id
app.get("/teadetails/:id", (req, res) => {
  const tea = teaData.find((t) => t.id === Number(req.params.id));

  if (!tea) {
    return res.status(404).json({ message: "Tea not found" });
  }

  res.status(200).json(tea);
});

// ✏️ update tea by id
app.put("/teadetails/:id", (req, res) => {
  const tea = teaData.find((t) => t.id === Number(req.params.id));

  if (!tea) {
    return res.status(404).json({ message: "Tea not found" });
  }

  const { name, price } = req.body;

  if (name) tea.name = name;
  if (price) tea.price = price;

  res.status(200).json(tea);
});

// 🗑️ delete tea by id
app.delete("/teadetails/:id", (req, res) => {
  const index = teaData.findIndex((t) => t.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: "Tea not found" });
  }

  teaData.splice(index, 1);
  res.status(204).send();
});

// server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
