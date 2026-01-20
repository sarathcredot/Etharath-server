


import { Schema, model, Document, ObjectId } from 'mongoose';



export interface IInstantQuote extends Document {
    createdBy: ObjectId,
    quoteDetails: {
        quoteNumber: string,
        quoteValidity: Date,
        quoteDate: Date,
        expiryDate: Date,
        pymentType: string,
        shippingVia: string,
        creditDays: {
            type: String
        }
    },
    customerDetails: {
        fullName: string,
        contactNumber: string,
        email: string,
        address: string,
        location: string,
        vechile: string,
        city: string,
        post: string,
        vechileRegNo: string
    },
    productDetail: [{

        productId: ObjectId,
        price: number,
        quantity: number,
        tax: number,
        totalAmmount: number,
    }],
    serviceDetails: [{
        serviceName: string,
        serviceCharge: number,
        totalAmmount: number,

    }],
    paymentDetails: {
        discount: number,
        shippingCharges: number,
        subTotal: number,
        grandTotal: number
    },
    quoteType: string,
    pdf?: string,


}

