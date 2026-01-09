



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
            _id: false,
            brandId: {
                type: Schema.Types.ObjectId,
                ref: 'Brand',

            },

        }
    ],
    authorised_brands: [
        {
            _id: false,
            brandId: {
                type: Schema.Types.ObjectId,
                ref: 'Brand',

            },

        }
    ],

    averageMonthlyVolume: {

        type: Number,

    },
    paymentMethod: {
        type: String
    },

    typeOfTyers: [
        String
    ],
    creditDays: {
        type: String
    },
    priority: {
        type: Number
    },


});

export const Priority = model("Priority", prioritySchema)
