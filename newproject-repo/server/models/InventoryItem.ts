import { Schema, model, Document } from 'mongoose';
import type { InventoryItem } from '../../types';

const InventoryItemSchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  category: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true, trim: true },
  minThreshold: { type: Number, required: true, min: 0, default: 10 },
  costPerUnit: { type: Number, required: true, min: 0, default: 0 },
  supplier: { type: String, default: '', trim: true },
  lastRestockedAt: { type: Number, default: Date.now },
});

InventoryItemSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const InventoryItemModel = model<InventoryItem & Document>('InventoryItem', InventoryItemSchema);

