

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
    userAttchedOfficialImgs: string[],
    userAttchedDefectiveImgs: string[],
    salesAgentAttchedOfficialImgs?: string[],
    salesAgentAttchedDefectiveImgs?: string[],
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
    waerehouseId: ObjectId
}



export type ClaimReqType = {

    orderId: ObjectId,
    reason: string,
    claimProductQuantity: number,
    userAttchedOfficialImgs: string[],
    userAttchedDefectiveImgs: string[]

}



export type UpdateClaimStstus = {

    status: string,
    salesAgentAttchedOfficialImgs?: string[],
    salesAgentAttchedDefectiveImgs?: string[],
    checkingRemarks: {
        type: String,

    },
    balanceThreshold: number
}