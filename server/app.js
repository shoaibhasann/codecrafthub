const express = require("express");
const cors = require("cors");
const coursesRoutes = require("./routes/course.routes.js");

const app = express();

const localhostOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || localhostOrigin.test(origin)) return callback(null, true);
      callback(new Error("Not allowed by CORS"), false);
    },
  }),
);

app.use(express.json());

app.use("/api/courses", coursesRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

module.exports = app;
