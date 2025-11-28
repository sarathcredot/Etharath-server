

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
                startDate: {
                    type: Date,
                    required: true,
                },
                endDate: {
                    type: Date,
                    required: true,
                    validate: {
                        validator: function (this: any, value: any) {
                            return value >= this.startDate;
                        },
                        message: "End date must be greater than or equal to start date.",
                    },
                },
                target: {
                    type: Number,
                    required: true,
                    min: [0, "Target value cannot be negative."],
                },
                achievement: {
                    type: Number,
                    default: 0,
                    min: [0, "Achievement cannot be negative."],
                },
                status: {
                    type: String,
                    enum: ["pending", "in_progress", "completed"],
                    default: "pending",
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);



export const TargetSalesAgent = model('TargetSalesAgent', targetSalesAgentSchema);