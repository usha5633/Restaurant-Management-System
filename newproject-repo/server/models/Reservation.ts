import { Schema, model, Document } from 'mongoose';
import type { Reservation } from '../../types';

const ReservationSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  customerName: { type: String, required: true, trim: true },
  customerPhone: { type: String, required: true, trim: true },
  customerEmail: { type: String, default: '', trim: true },
  tableNumber: { type: String, default: '', trim: true },
  guests: { type: Number, required: true, min: 1, max: 20 },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'seated', 'completed', 'cancelled'],
    default: 'pending',
  },
  specialRequests: { type: String, default: '', trim: true },
  createdAt: { type: Number, default: Date.now },
});

ReservationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    if (ret.customerId) {
      ret.customerId = ret.customerId.toString();
    }
    delete ret._id;
  },
});

export const ReservationModel = model<Reservation & Document>('Reservation', ReservationSchema);

