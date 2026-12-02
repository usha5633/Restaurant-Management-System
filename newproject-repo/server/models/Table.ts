import { Schema, model, Document } from 'mongoose';
import type { RestaurantTable } from '../../types';

const TableSchema = new Schema({
  tableNumber: { type: String, required: true, unique: true, trim: true },
  capacity: { type: Number, required: true, min: 1, max: 20 },
  location: {
    type: String,
    enum: ['Indoor', 'Patio', 'VIP', 'Window'],
    default: 'Indoor',
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved'],
    default: 'available',
  },
  currentOrderId: { type: String, default: '' },
});

TableSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const TableModel = model<RestaurantTable & Document>('Table', TableSchema);

