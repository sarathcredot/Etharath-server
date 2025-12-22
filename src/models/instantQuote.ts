
import { Schema, model, Document, ObjectId } from 'mongoose';
import { IInstantQuote } from "../types/instantQuote"




const InstantQuoteSchema = new Schema<IInstantQuote>(
    {
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        quoteDetails: {
            quoteNumber: { type: String, required: true },
            quoteValidity: { type: Date, required: true },
            quoteDate: { type: Date, required: true },
            expiryDate: { type: Date, required: true },
            paymentType: { type: String, required: true },
            shippingVia: { type: String, required: true },
            creditDays: { type: String },
        },

        customerDetails: {
            fullName: { type: String, required: true },
            contactNumber: { type: String, required: true },
            email: { type: String },
            address: { type: String, required: true },
            location: { type: String },
            vehicle: { type: String },
            city: { type: String },
            post: { type: String },
            vehicleRegNo: { type: String },
        },

        productDetail: [
            {
                productId: {
                    type: Schema.Types.ObjectId,
                    ref: "ProductStocksVendor",
                    required: true,
                },
                price: { type: Number, required: true },
                quantity: { type: Number, required: true },
                tax: { type: Number, default: 0 },
                totalAmount: { type: Number, required: true },
            },
        ],

        serviceDetails: [
            {
                serviceName: { type: String, required: true },
                serviceCharge: { type: Number, required: true },
                totalAmount: { type: Number, required: true },
            },
        ],

        paymentDetails: {
            discount: { type: Number, default: 0 },
            shippingCharges: { type: Number, default: 0 },
            subTotal: { type: Number, required: true },
            grandTotal: { type: Number, required: true },
        },

        quoteType: { type: String, required: true, enum: ["instant", "official"] },
    },
    { timestamps: true }
);


export const InstantQuote = model<IInstantQuote>("InstantQuote", InstantQuoteSchema);



