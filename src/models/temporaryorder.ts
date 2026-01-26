

import { Schema, model, Document, ObjectId } from 'mongoose';


const temporaryorderSchema = new Schema({

    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    stockIdByVendor: {
        type: Schema.Types.ObjectId,
        ref: "ProductStocksVendor",
        required: true
    },

    vendorId: {

        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    price: {
        type: Number,

    },
    quantity: {
        type: Number,
        default: 1
    },
    orderDate: {
        type: Date,

    },
    deliveryDate: {
        type: Date,

    },
    temporaryOrder: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    note: {
        type: String,
    }
},
    {
        timestamps: true
    }
);

export const TemporaryOrder = model('TemporaryOrder', temporaryorderSchema);