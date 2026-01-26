

import { Schema, ObjectId, model } from "mongoose"
import { IorderType } from "../types/order"



const orderSchema = new Schema<IorderType>({

    orderId: {

        type: String,
        required: true


    },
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
    quantity: {
        type: Number,
        default: 1
    },
    freeQuantity: {
        type: Number,
        default: 0
    },
    price: {
        type: Number,
        required: true
    },
    warehouseId: {
        type: Schema.Types.ObjectId,
        ref: "Warehouse",
        required: true
    },

    totalPrice: {
        type: Number,
        required: true
    },
    isDiscounted: {
        type: Boolean,
        default: false
    },
    discount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        default: "pending",
        enum: ["pending", "in-progress", "delivered", "cancelled", "deleted", "rejected"]

    },
    agentStatus: {
        type: String,
        default: "new",
    },
    warranty_type: {
        type: String,
        enum: ["year", "month"],
        required: true,
    },

    warrantyPeriod: {

        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        default: "unpaid",
        enum: ["unpaid", "paid", "refunded"]
    },
    paymentMethod: {
        type: String,

    },
    orderDate: {
        type: Date,
        default: Date.now
    },
    assignedToSalesAgent: {
        type: Schema.Types.ObjectId,
        ref: "User"

    },
    agentNote: {
        type: String
    },
    assignedDate: {
        type: Date
    },

    deliveryDate: {
        type: Date
    },
    cancelledDate: {
        type: Date
    },
    rejectedDate: {
        type: Date
    },
    deletedDate: {
        type: Date
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",

    },
    isDeleted: {
        type: Boolean,
        default: false
    },



},
    { timestamps: true }
)

orderSchema.index({ vendorId: 1 });
orderSchema.index({ userId: 1 });



export const Order = model("Order", orderSchema)











