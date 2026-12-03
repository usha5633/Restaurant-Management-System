import { Schema, model, Document } from 'mongoose';
import type { RestaurantSettings } from '../../types';

const SettingsSchema = new Schema({
  restaurantName: { type: String, required: true, default: 'The Manna Restaurant', trim: true },
  tagline: { type: String, default: 'Where Every Meal Feels Divine', trim: true },
  address: { type: String, default: '42 Culinary Square, 100 Feet Road, Indiranagar, Bengaluru 560038', trim: true },
  phone: { type: String, default: '+91 80 4123 9000', trim: true },
  email: { type: String, default: 'hello@mannarestaurant.com', trim: true },
  gstin: { type: String, default: '29AABCM1234F1Z5', trim: true },
  taxRatePercent: { type: Number, default: 5, min: 0, max: 30 },
  weekdayHours: { type: String, default: '11:00 AM – 11:00 PM', trim: true },
  weekendHours: { type: String, default: '10:00 AM – 11:45 PM', trim: true },
  acceptingOrders: { type: Boolean, default: true },
  acceptingReservations: { type: Boolean, default: true },
  updatedAt: { type: Number, default: Date.now },
});

SettingsSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const SettingsModel = model<RestaurantSettings & Document>('Settings', SettingsSchema);
