// models/contentSchema.js
import mongoose from 'mongoose';

const contentItemSchema = new mongoose.Schema({
  type: { type: String, enum: ['notes', 'video', 'blog'], required: true },
  title: String,
  description: String,
  url: String, // for videos
  filePath: String, // for notes
  blogPath: String, // for blog .txt file
}, { _id: false });

const contentSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  classGrade: { type: String, enum: ['9th Grade', '10th Grade', '11th Grade', '12th Grade'], required: true },
  items: [contentItemSchema],
  adminApproval: { type: Boolean, default: false }
}, { timestamps: true });

// Export models for each class
export const Class9 = mongoose.model('Class9', contentSchema, 'class9');
export const Class10 = mongoose.model('Class10', contentSchema, 'class10');
export const Class11 = mongoose.model('Class11', contentSchema, 'class11');
export const Class12 = mongoose.model('Class12', contentSchema, 'class12');
