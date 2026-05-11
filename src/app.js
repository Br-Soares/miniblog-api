const express = require("express");
const path = require("path");
const app = express();

// CORS
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// Serve o HTML
app.use(express.static(path.join(__dirname, "../public")));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/articles", require("./routes/article.routes"));
app.use("/api/categories", require("./routes/category.routes"));

const { notFound, errorHandler } = require("./middleware/error.middleware");
app.use(notFound);
app.use(errorHandler);

module.exports = app;