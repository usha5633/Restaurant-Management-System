import { Schema, model, Document } from 'mongoose';
import type { MenuItem } from '../../types';

const MenuItemSchema = new Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  imageUrl: { type: String, required: true },
  category: { type: String, required: true, trim: true },
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  prepTimeMins: { type: Number, default: 15, min: 1 },
  orderCount: { type: Number, default: 0 },
  tags: { type: [String], default: [] },
});

MenuItemSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const MenuItemModel = model<MenuItem & Document>('MenuItem', MenuItemSchema);
