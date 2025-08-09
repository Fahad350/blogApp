const express = require("express");
const User = require("../Models/user");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Blog = require("../Models/blog");
const Coment = require("../Models/comment");

const router = express.Router();

const uploadPath = path.resolve("./public/uploads/");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  },
});

const upload = multer({ storage: storage });

router.get("/add-new", (req, res) => {
  return res.render("Addblog", {
    user: req.user,
  });
});

router.get("/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate("createdBy");
  const coments = await Coment.find({ blogId: req.params.id }).populate(
    "createdBy"
  );
  console.log("blog", blog);
  return res.render("blog", {
    user: req.user,
    blog,
    coments,
  });
});

router.post(
  "/update/:blogId",
  upload.single("coverImage"),
  async (req, res) => {
    const { title, body } = req.body;

    try {
      const blog = await Blog.findById(req.params.blogId);

      if (!blog) {
        return res.status(404).send("Blog not found");
      }

      blog.title = title;
      blog.body = body;

      if (req.file) {
        // Optionally delete old image here
        blog.coverImageURL = `uploads/${req.file.filename}`;
      }

      await blog.save();
      return res.redirect(`/blog/${blog._id}`);
    } catch (err) {
      console.error(err);
      return res.status(500).send("Error updating blog");
    }
  }
);

router.post("/delete/:blogId", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);

    if (!blog) return res.status(404).send("Blog not found");

    if (!req.user || blog.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).send("Unauthorized");
    }

    await Blog.findByIdAndDelete(req.params.blogId);
    return res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting blog");
  }
});

router.post("/coment/:blogId", async (req, res) => {
  await Coment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id,
  });
  return res.redirect(`/blog/${req.params.blogId}`);
});

router.post("/", upload.single("coverImage"), async (req, res) => {
  const { title, body } = req.body;
  const blog = await Blog.create({
    title,
    body,
    createdBy: req.user._id,
    coverImageURL: `uploads/${req.file.filename}`,
  });
  return res.redirect(`/blog/${blog._id}`);
});

module.exports = router;
