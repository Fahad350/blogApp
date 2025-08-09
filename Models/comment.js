const { Schema, model } = require("mongoose");

const comentSchema = new Schema(
  {
    content: {
      type: String,
      require: true,
    },
    blogId: {
      type: Schema.Types.ObjectId,
      ref: "blog",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
    },
  },
  { timestamps: true }
);

const Coment = model("coment", comentSchema);

module.exports = Coment;
