

import { Schema, model, Document, ObjectId } from 'mongoose';


export interface IBrand extends Document {
  name: string;
  imageUrl: string;
  isActive: boolean;
  imageUrl2: string,
  priority: number

}

const BrandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    imageUrl2: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    priority: { type: Number, required: true },

  },
  { timestamps: true }
);

export const Brand = model<IBrand>('Brand', BrandSchema);



