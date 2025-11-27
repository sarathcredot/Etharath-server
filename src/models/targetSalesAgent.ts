

import { Schema, model, Document, ObjectId } from 'mongoose';




const targetSalesAgentSchema = new Schema(
    {
        salesAgentId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,

        },

        targets: [
            {
                Date: {
                    type: Date,
                    required: true,
                },

                target: {
                    type: Number,
                    default: 0,
                    min: [0, "Target value cannot be negative."],
                },

            },
        ],
    },
    {
        timestamps: true,
    }
);



export const TargetSalesAgent = model('TargetSalesAgent', targetSalesAgentSchema);