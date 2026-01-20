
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
            quoteNumber: { type: String, required: true,unique: true },
            quoteValidity: { type: String, required: true },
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
                productName: {
                    type: String,
                },
                brandName: {
                    type: String,
                },
                width: {
                    type: Number,
                },
                height: {
                    type: Number,
                },
                size: {

                    type: String,
                },

                price: { type: Number },
                quantity: { type: Number },
                tax: { type: Number, default: 0 },
                totalAmount: { type: Number },
            },
        ],

        serviceDetails: [
            {
                serviceName: { type: String },
                serviceCharge: { type: Number },
                totalAmount: { type: Number },
            },
        ],

        paymentDetails: {
            discount: { type: Number, default: 0 },
            shippingCharges: { type: Number, default: 0 },
            subTotal: { type: Number, required: true },
            grandTotal: { type: Number, required: true },
        },

        quoteType: { type: String, required: true, enum: ["instant", "official"] },
        pdf: { type: String},
    },
    { timestamps: true }
);


export const InstantQuote = model<IInstantQuote>("InstantQuote", InstantQuoteSchema);



