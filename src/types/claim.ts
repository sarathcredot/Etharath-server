

import { Schema, model, Document, ObjectId } from 'mongoose';
import { string } from 'zod';


export type IclaimType = {

    claimId: string,
    userId: ObjectId,
    orderId: ObjectId,
    vendorId: ObjectId,
    reason: string,
    status: string,
    agentStatus: string,
    claimProductQuantity: number,
    // userAttchedOfficialImgs: any,
    // userAttchedDefectiveImgs: any,
    userAttchedImgs: any,
    salesAgentAttchedOfficialImgs?: any,
    salesAgentAttchedDefectiveImgs?: any,
    balanceThreshold: number,
    requestedDate: Date,
    approvedDate: Date,
    rejectedDate: Date
    cancelledDate: Date,
    completedDate: Date,
    assignedToSalesAgent?: ObjectId,
    assignedDate?: Date,
    checkingRemarks: string,
    verifiedData: Date,
    createdBy: ObjectId,
    warehouseId: ObjectId,
    isDeleted: boolean,
    deletedDate: Date,
    groupedClaimQuantity: [
        {
            otd: number,
            rtd: number,
            quantity: number,
            refundAmount: number,
            refundValue: string
        }
    ],
    refundAmount: number,
    refundValue: string
}



export type ClaimReqType = {

    orderId: ObjectId,
    reason: string,
    claimProductQuantity: number,
    // userAttchedOfficialImgs: any,
    // userAttchedDefectiveImgs: any
    userAttchedImgs: any

}




export type UpdateClaimStstus = {

    status: string,
    salesAgentAttchedOfficialImgs?: any,
    salesAgentAttchedDefectiveImgs?: any,
    assignedToSalesAgent: any,

    checkingRemarks: {
        type: String,

    },
    balanceThreshold: number,
    groupedClaimQuantity: [
        {
            otd: number,
            rtd: number,
            quantity: number
        }
    ]
}