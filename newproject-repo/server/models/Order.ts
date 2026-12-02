import { Schema, model, Document } from 'mongoose';
import type { Order, OrderItemSnapshot } from '../../types';

const OrderItemSnapshotSchema = new Schema<OrderItemSnapshot>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    imageUrl: { type: String, default: '' },
    category: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema({
  orderNumber: { type: String, required: true, unique: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  customerName: { type: String, default: 'Guest Customer', trim: true },
  customerPhone: { type: String, default: '', trim: true },
  items: { type: [OrderItemSnapshotSchema], required: true },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending',
    required: true,
  },
  createdAt: { type: Number, default: Date.now },
  updatedAt: { type: Number, default: Date.now },
  subtotal: { type: Number, required: true, min: 0 },
  tax: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  dealCode: { type: String, default: '' },
  total: { type: Number, required: true, min: 0 },
  orderType: { type: String, enum: ['dine-in', 'take-out'], required: true },
  tableNumber: { type: String, default: '' },
  roomNumber: { type: String, default: '' },
  notes: { type: String, default: '' },
  paymentMethod: {
    type: String,
    enum: ['cash', 'upi', 'card', 'netbanking'],
    default: 'cash',
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending',
    required: true,
  },
  idempotencyKey: { type: String, unique: true, sparse: true },
});

OrderSchema.set('toJSON', {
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

export const OrderModel = model<Order & Document>('Order', OrderSchema);
