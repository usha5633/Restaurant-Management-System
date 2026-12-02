import mongoose from 'mongoose';

export const isValidObjectId = (id: string): boolean => mongoose.Types.ObjectId.isValid(id);

export const cleanString = (val: unknown): string => (typeof val === 'string' ? val.trim() : '');

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const roundMoney = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

