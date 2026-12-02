import { Schema, model, Document } from 'mongoose';
import type { Deal } from '../../types';

const DealSchema = new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  discountPercent: { type: Number, required: true, min: 1, max: 90, default: 10 },
  minOrderAmount: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true },
  validUntil: { type: String, default: '' },
});

DealSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const DealModel = model<Deal & Document>('Deal', DealSchema);
