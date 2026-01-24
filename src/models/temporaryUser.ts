

import { Schema, model, Document, ObjectId } from 'mongoose';




const temporaryUserSchema = new Schema({

    userName: {
        type: String,
        required: true
    },
    email: {
        type: String,
    },
    phoneNumber: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
},
    {
        timestamps: true
    }
);

export const TemporaryUser = model("TemporaryUser", temporaryUserSchema)