const express = require("express");
const { default: helmet } = require("helmet");
const cors = require("cors");
const cookiesParser = require("cookie-parser");
const mongoose = require("mongoose");

const authRouter = require("./routers/authRouter");
const postRouter = require("./routers/postsRouter");

const app = express();
app.use(cors());
app.use(helmet());
app.use(cookiesParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB", err);
  });

  app.use("/api/auth", authRouter);
  app.use("/api/posts", postRouter);
app.get("/", (req, res) => {
  res.json({ message: "Hello, world!" });
});

app.listen(process.env.PORT, () => {
  console.log("Server is running ....");
});
