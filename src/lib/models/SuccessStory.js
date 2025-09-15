// lib/model/SuccessStoryModel.js
import mongoose from "mongoose";

const successStorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, 
    story: { type: String, required: true },
    image: { type: String, required: true }, 
  },
  { timestamps: true }
);

export const SuccessStory =
  mongoose.models.SuccessStory || mongoose.model("SuccessStory", successStorySchema);
