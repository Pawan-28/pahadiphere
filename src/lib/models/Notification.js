// src/lib/models/Notification.js
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // Who receives the notification
  from: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Who triggered it
  type: { type: String, required: true }, // e.g., 'profile_view'
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);
