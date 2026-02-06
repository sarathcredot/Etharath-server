import { Schema, model, Document, ObjectId } from 'mongoose';




export type BrandType = {

    name: string,
    imageUrl: string,
}


export interface IProductType extends Document {

    productName: string,
    brand: ObjectId,
    category: string,
    imageUrl: string[],
    isVerified: string,
    isSuspend: Boolean,
    createdBY: ObjectId,
    origin: ObjectId,
    yearOfManufacturer: ObjectId,
    width: number,
    height: number,
    size: string,
    description: string,
    mrp: number,
    features: string[],
    priority: number,
    vendorRequested: boolean,
    addToList:boolean


}




export type ProductType = {

    productName: string,
    brand: ObjectId,
    category: string,
    imageUrl: string[],
    origin: string,
    yearOfManufacturer: string,
    width: number,
    height: number,
    size: number,
    priority: number



}


export type GetallArrgu = {

    search: any,
    status?: any,
    isSuspend?: any,
    page: number,
    limit: number,
    role?: string,
    filter?: any,
    startDate?: string,
    endDate?: string
}

export type AccessRequesType = {

    productId: ObjectId,
    requestedBy: ObjectId,
    price_normal_customer: number,
    price_loyal_customer: number
    warrantyPeriod: number,
    warranty_type: string,
    hidePrice?: boolean

}


export type ProductStockVenderType = {


    price_normal_customer: number,
    price_loyal_customer: number
    warrantyPeriod: number,
    warranty_type: string


}


