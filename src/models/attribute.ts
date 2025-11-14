

import { Schema, model, Document, ObjectId } from 'mongoose';


const attributeItemSchema = new Schema(
    {
        value: { type: String, required: true },
        status: {
            type: Boolean,
            default: true
        },
        priority: {
            type: Number
        },
    },
    { _id: true }
);


const attributesSchema = new Schema({

    origin: [attributeItemSchema],

    yearOfManufacturer: [attributeItemSchema]

});




export const Attributes = model("Attributes", attributesSchema);






