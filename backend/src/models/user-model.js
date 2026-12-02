import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, {
  timestamps: true,
  toJSON: {
    transform(_doc, result) {
      delete result.passwordHash;
      delete result.__v;
      delete result.createdAt;
      delete result.updatedAt;
      return result;
    },
  },
});

export const User = mongoose.model("User", userSchema);
