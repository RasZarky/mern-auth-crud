const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email required"],
      unique: true,
      trim: true,
      minLeangth: [5, "Email must be at least 5 characters"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minLength: 6,
      trim: true,
      select: false,
    },
    verified: { type: Boolean, default: false },
    evrificationCode: { type: String, select: false },
    verificationCodeValidation: { type: Number, select: false },
    forgotPasswordCode: { type: String, select: false },
    forgotPasswordCodeValidation: { type: Number, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
