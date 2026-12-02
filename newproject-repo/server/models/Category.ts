import { Schema, model, Document } from 'mongoose';
import type { Category } from '../../types';

const CategorySchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: '', trim: true },
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
});

CategorySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const CategoryModel = model<Category & Document>('Category', CategorySchema);

