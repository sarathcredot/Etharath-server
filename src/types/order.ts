
import { Schema, model, Document, ObjectId } from 'mongoose';






export type IorderType = {
    orderId: string,
    userId: ObjectId,
    products: []
    totalPrice: number,
    status: string,
    stockIdByVendor: ObjectId,
    vendorId: ObjectId,
    quantity: number,
    freeQuantity: number
    price: number,
    isDiscounted: boolean,
    discount: number,
    waerehouseId: ObjectId,
    paymentStatus: string,
    paymentMethod: string,
    orderDate: Date,
    assignedDate: Date,
    deliveryDate: Date,
    cancelledDate: Date,
    agentStatus: string,
    assignedToSalesAgent: ObjectId,
    agentNote: string
    warranty_type: string,
    warrantyPeriod: number,
    createdBy: ObjectId,
    isDelated: boolean,
    rejectedDate: Date,
    deletedDate: Date
}



export type OrderType = {


    stockByVendor: ObjectId[],
    quantity: number


}




