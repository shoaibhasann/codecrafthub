const express = require("express");
const cors = require("cors");
const coursesRoutes = require("./routes/course.routes.js");

const app = express();

const allowedOrigins = ["http://localhost:3000", "http://localhost:5000"];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        return callback(new Error("Not allowed by CORS"), false);
      }
      return callback(null, true);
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
