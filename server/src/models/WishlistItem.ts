import mongoose, { Schema, model } from 'mongoose';

export interface IWishlistItemDocument extends mongoose.Document {
  userId: string;
  bookId?: string;
  title: string;
  author: string;
  type: 'existing' | 'missing';
  reason?: string;
  upvotes: number;
  createdAt: string;
}

const wishlistItemSchema = new Schema<IWishlistItemDocument>({
  id: { type: String, required: true, unique: true, trim: true },
  userId: { type: String, required: true },
  bookId: { type: String },
  title: { type: String, required: true },
  author: { type: String, required: true },
  type: { type: String, enum: ['existing', 'missing'], default: 'missing' },
  reason: { type: String },
  upvotes: { type: Number, default: 1 },
  createdAt: { type: String, required: true }
}, { timestamps: true });

const WishlistItem = model<IWishlistItemDocument>('WishlistItem', wishlistItemSchema);

export default WishlistItem;
