

import { Schema, ObjectId, model } from "mongoose"




const proCategorySchem = new Schema({

    categoryName: {
        type: String,
        required: true
    },
    fields: [
        {
            type: String
        }
    ]
})


export const ProCategory = model("ProCategory", proCategorySchem);
