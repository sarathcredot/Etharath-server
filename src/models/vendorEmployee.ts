
import { Schema, model, Document, ObjectId } from 'mongoose';




const roleSchema = new Schema({
    roleName: {
        type: String,
        required: true,
        unique: true,
    },
    description: {
        type: String,
    },
    permissions: {
        type: [String]
    },
    isSuspend: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
})




const vendorEmployeeSchema = new Schema({

    vendorId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phoneNumber: {
        type: String,
        required: true,
        unique: true
    }
    ,designation: {
        type: String
    },
    imgUrl: {
        type: String,
    },
    role: {
        type: String,
        default: "vendor_employee"
    },

    accType: {
        type: String,
        enum: ['SUPER', 'SUB'],
        required: true,
    },
    access: [
        { type: String, }
    ],
    isSelectedWareHouse: {
        type: Boolean,
        default: false
    },
    allowWareHouse: [
        { type: Schema.Types.ObjectId }
    ],

    isSuspend: {
        type: Boolean,
        default: false
    },

}, { timestamps: true }
)



export const VendorEmployee = model('VendorEmployee', vendorEmployeeSchema);

export const Role = model('VendorEmployeeRole', roleSchema);