import mongoose, { Schema, model } from "mongoose";

export interface IBookDocument extends mongoose.Document {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  sourceType: "library" | "peer";
  ownerId?: string;
  ownerName?: string;
  availabilityStatus: "available" | "borrowed" | "requested" | "unavailable";
  coverImage?: string;
  condition?: string;
  lendingDurationDays?: number;
  wishlistCount: number;
  borrowCount: number;
  createdAt: string;
  rating?: number;
  review?: string;
}

const bookSchema = new Schema<IBookDocument>(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    sourceType: { type: String, enum: ["library", "peer"], required: true },
    ownerId: { type: String },
    ownerName: { type: String },
    availabilityStatus: {
      type: String,
      enum: ["available", "borrowed", "requested", "unavailable"],
      default: "available"
    },
    coverImage: { type: String },
    condition: { type: String },
    lendingDurationDays: { type: Number },
    wishlistCount: { type: Number, default: 0 },
    borrowCount: { type: Number, default: 0 },
    createdAt: { type: String, required: true },
    rating: { type: Number },
    review: { type: String }
  },
  { timestamps: true }
);

const Book = model<IBookDocument>("Book", bookSchema);

export default Book;