

import { Schema, model, Document, ObjectId } from 'mongoose';
import { KYC_STATUS } from "../utils/constants"



// const kycSchema = new Schema({
//     createdBy: {
//         type: Schema.Types.ObjectId,
//         ref: "User",
//         required: true
//     },
//     businessName: { type: String, required: true, trim: true },
//     tradeLicenseNumber: { type: String, required: true, unique: true },
//     licenseExpiryDate: { type: Date, required: true },
//     emiratesId: { type: String, required: true },
//     contactPerson: { type: String, required: true },
//     contactNumber: { type: String, required: true },
//     email: { type: String, required: true, lowercase: true },
//     emirate: {
//         type: String,
//         enum: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Fujairah', 'Ras Al Khaimah', 'Umm Al Quwain'],
//         required: true
//     },
//     vatNumber: { type: String },
//     documents: {
//         tradeLicense: { type: String, required: true },
//         emiratesIdCopy: { type: String, required: true },
//         vatCertificate: { type: String },
//     },
//     address: {
//         streetAddress: { type: String, required: true },
//         area: { type: String, required: true },
//         city: { type: String, required: true },
//         poBox: { type: String }
//     },
//     kycStatus:{
//         type:String,
//         enum:['pending', 'approved', 'rejected'],
//         default:KYC_STATUS.PENDING
//     }

// }, { timestamps: true }
// )



const kycSchema = new Schema({

    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    shop_name: {
        type: String,

    },
    business_name: {
        type: String,

    },
    email: {
        type: String,
        // unique: true
    },
    phoneNumber: {
        type: String
    },
    location: {
        type: String
    },
    business_address: {
        type: String,

    },
    business_area: {
        type: String,

    },

    business_type: {
        type: String,

    },
    shop_location: {

        type: String,

    },
    tradeLicenseNumber: {
        type: String,
        required: true,
        unique: true
    },
    vatNumber: {
        type: String,
        // required: true,
        unique: true
    },
    tradeLicenseRegistrationDate: {
        type: Date,
        required: true
    },
    tradeLicenseExpiryDate: {
        type: Date,
        required: true
    },

    documents: {
        tradeLicense: {
            type: String,
            required: true
        },
        vatDoc: {
            type: String,
            // required: true
        },

    },
    shop_address: {

        type: String,

    },

    city: {
        type: String,

    },

    post: {
        type: String,
        required: true
    },

    business_hours: {
        type: String,
        required: true
    },

    shop_contact_number: {
        type: String,
    },

    shop_photo_logo: {

        type: String,
        required: true
    },
    vendor_logo: {

        type: String,
    },
    geo_location: {

        type: String,

    },

    kycStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: KYC_STATUS.PENDING
    },
    isAccount_deleted: {
        type: Boolean,
        default: false
    },
    description: {
        type: String
    },
    geoLat: {
        type: Number
    },
    geoLng: {
        type: Number
    }
},
    { timestamps: true }
)


kycSchema.index({ createdBy: 1 });


export const Kyc = model('Kyc', kycSchema);
