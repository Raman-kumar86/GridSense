import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true },
  name: { type: String },
  email: { type: String },
  isPremium: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Ensure no old 'uid' index causes issues (mongoose handles schema, but old indexes might need manual cleanup if they persist)
const User = mongoose.model("User", userSchema);

export default User;
