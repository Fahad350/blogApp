require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
const cookieParser = require("cookie-parser"); //middleware
const Blog = require("./Models/blog"); //blog model import

const { connectToMongoDb } = require("./config/connection"); //connection import

connectToMongoDb(process.env.MONGO_URL).then(
  (
    e //connection url
  ) => console.log("Mongo db is Connected!")
);

const userRoute = require("./Routes/user");
const blogRoute = require("./Routes/blog");
const { checkForAuthenticationCookie } = require("./middleware/auth");

const PORT = process.env.PORT || 8000;

//middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.set("view engine", "ejs"); //for using ejs module
app.set("views", path.resolve("./views"));
app.listen(PORT, () => console.log(`Server Running on Port: ${PORT}`));

app.get("/", async (req, res) => {
  const allBlogs = await Blog.find({});
  res.render("home", {
    user: req.user,
    blogs: allBlogs,
  });
});

app.use("/user", userRoute);
app.use("/blog", blogRoute);

module.exports = app;
