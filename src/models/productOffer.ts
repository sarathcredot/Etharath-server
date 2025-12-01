


import { Schema, model, Document, ObjectId } from 'mongoose';


const productOffer = new Schema(
    {
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        offerName: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
        },


        // percentage | flat | buy-get
        offerType: {
            type: String,
            enum: ["percentage", "flat", "buy-get"],
            required: true,
        },

        // Percentage or flat discount value
        discountValue: {
            type: Number,
            default: null,
        },

        // buy-get specific fields
        buyQuantity: {
            type: Number,
            default: null,
        },
        getQuantity: {
            type: Number,
            default: null,
        },

        minemumPurchaseAmount: {
            type: Number,
            default: 0,
        },

        // Offer Validity
        startDate: {
            type: Date,
            required: true,
        },
        endDate: {
            type: Date,
            required: true,
        },

        status: {
            type: Boolean,
            default: true,
        },
        deleted: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
)


export const ProductOffer = model("ProductOffer", productOffer);