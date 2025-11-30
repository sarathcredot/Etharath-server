

import { Schema, model, Document, ObjectId } from 'mongoose';





const customerOfVendorSchema = new Schema({

    vendorId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    customerId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    typweOfCustomer: {
        type: String,
        enum: ["loyal", "normal"],
        required: true
    }

},
    {
        timestamps: true
    }
)

export const CustomerOfVendor = model('CustomerOfVendor', customerOfVendorSchema);


