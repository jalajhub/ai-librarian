import mongoose, { Schema, model } from "mongoose";

export interface IBorrowRequestDocument extends mongoose.Document {
  id: string;
  bookId: string;
  bookTitle: string;
  requesterId: string;
  requesterName: string;
  ownerId: string;
  ownerName: string;
  requestDate: string;
  dueDate: string;
  status: "pending" | "approved" | "rejected" | "returned" | "overdue";
  notes?: string;
}

const borrowRequestSchema = new Schema<IBorrowRequestDocument>(
  {
    id: { type: String, required: true, unique: true },
    bookId: { type: String, required: true },
    bookTitle: { type: String, required: true },
    requesterId: { type: String, required: true },
    requesterName: { type: String, required: true },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    requestDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "returned", "overdue"],
      default: "pending"
    },
    notes: { type: String }
  },
  { timestamps: true }
);

const BorrowRequest = model<IBorrowRequestDocument>(
  "BorrowRequest",
  borrowRequestSchema
);

export default BorrowRequest;
