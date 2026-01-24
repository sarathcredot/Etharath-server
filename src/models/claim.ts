

import { Schema, ObjectId, model } from "mongoose"
import { IclaimType } from "../types/claim"



const claimSchema = new Schema<IclaimType>({
    claimId: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    orderId: {
        type: Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    vendorId: {
        type: Schema.Types.ObjectId,
        ref: "User",

    },
    warehouseId: {
        type: Schema.Types.ObjectId,
        ref: "Warehouse",

    },

    claimProductQuantity: {
        type: Number,
        required: true
    },
    reason: {
        type: String,
        // required: true
    },
    // userAttchedOfficialImgs: {

    //     fullTyrePicture: {
    //         type: String
    //     },
    //     brandName: {
    //         type: String
    //     },
    //     seriaNo: {
    //         type: String
    //     },
    //     dOT: {
    //         type: String
    //     },
    //     pattern: {
    //         type: String
    //     },
    // },
    // userAttchedDefectiveImgs: {

    //     tyreTread: {
    //         type: String
    //     },
    //     defectPicture1: {
    //         type: String
    //     },
    //     defectPicture2: {
    //         type: String
    //     },
    //     innerlinePicture: {

    //         type: String
    //     },
    //     treadDept1: {
    //         type: String
    //     },
    //     treadDept2: {
    //         type: String
    //     },
    //     treadDept3: {
    //         type: String
    //     },
    //     treadDept4: {
    //         type: String
    //     },
    // },


    userAttchedImgs: [

        {
            type: String
        }

    ],

    status: {
        type: String,
        default: "pending",
        enum: ["pending", "in-progress", "cancelled", "verified", "approved", "rejected", "completed", "deleted"]
    },
    isDelated: {
        type: Boolean,
        default: false
    },
    deletedDate: {
        type: Date
    },
    agentStatus: {
        type: String,
        default: "new",
    },
    balanceThreshold: {
        type: Number
    },
    requestedDate: {
        type: Date,
        default: Date.now
    },
    approvedDate: {
        type: Date,
    },
    rejectedDate: {
        type: Date
    },
    cancelledDate: {
        type: Date
    },
    completedDate: {
        type: Date
    },
    verifiedData: {
        type: Date
    },


    assignedToSalesAgent: {
        type: Schema.Types.ObjectId,
        ref: "User"

    },
    salesAgentAttchedOfficialImgs: {

        fullTyrePicture: {
            type: String
        },
        brandName: {
            type: String
        },
        seriaNo: {
            type: String
        },
        dOT: {
            type: String
        },
        pattern: {
            type: String
        },
    },
    salesAgentAttchedDefectiveImgs: {

        tyreTread: {
            type: String
        },
        defectPicture1: {
            type: String
        },
        defectPicture2: {
            type: String
        },
        innerlinePicture: {

            type: String
        },
        treadDept1: {
            type: String
        },
        treadDept2: {
            type: String
        },
        treadDept3: {
            type: String
        },
        treadDept4: {
            type: String
        },
    },
    assignedDate: {
        type: Date
    },
    checkingRemarks: {
        type: String,
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",

    },
    groupedClaimQuantity: [
        {
            otd: { type: Number },
            rtd: { type: Number },
            quantity: { type: Number },
            refundAmount: { type: Number },
            refundValue: { type: String }
        }
    ],
    refundAmount: {
        type: Number
    },
    refundValue: {
        type: String
    }

},
    {
        timestamps: true
    }
);

claimSchema.index({ vendorId: 1 });
claimSchema.index({ userId: 1 });



export const Claim = model<IclaimType>("Claim", claimSchema);