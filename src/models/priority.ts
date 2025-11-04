



import { ref } from "process";
import { ICartType } from "../types/cart"
import { Schema, ObjectId, model } from "mongoose"



const prioritySchema = new Schema({

    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    brands: [
        {
            brandId: {
                type: Schema.Types.ObjectId,
                ref: 'Brand',
                required: true
            },
            isAuthorized: {
                type: Boolean,
                default: false
            }
        }
    ],

    averageMonthlyVolume: {

        type: Number,

    },
    pymentMethod: {
        type: String
    }


});

export const Priority = model("Priority", prioritySchema)
