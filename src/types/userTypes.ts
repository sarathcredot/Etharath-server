

import { Schema, model, Document, ObjectId } from 'mongoose';



export interface IUserType extends Document {
    userName: string;
    email: string;
    phoneNumber: string;
    role: string;
    isVerified?: string;
    isSuspend?: boolean;
    isAccount_deleted?: boolean;
    password?: string;
    imgUrl?: string;
    salesAgentOwner?: ObjectId | null;
    location: string,
    eidNo: string,
    eidFile: string,
    vendorTag: string,
    active_plan: ObjectId | null,
    designation: string,
    language: string[],
    salesAgentTarget?: number,
    eidExpiryDate: any,
    priority:number

}


export type UserReqType = {

    userName: string;
    email?: string;
    phoneNumber: string;
    role: string;
    password?: string;
    imgUrl?: string;
    salesAgentTarget?: number;

}


export type UserRole = {

    ADMIN: 'admin';
    VENDER: "vendor";
    RETAILER: "retailer";
    SALES_EXECUTIVE: "sales_executive";
    VENDOR_EMPLOYEE: "vendor_employee";
}


export type LoginDataType = {

    emailOrPhoneNumber: string,
    password?: string
    role: string
}

export type KycType = {

    PENDING: 'pending';
    APPROVED: 'approved';
    REJECTED: 'rejected';
}



export type KycDetails = {
    createdBy: ObjectId;
    kycDetails: {
        shop_name?: string;
        business_name: string;
        email: string;
        phoneNumber: string;
        location?: string;
        business_address?: string;
        business_area?: string;
        business_type?: string;
        shop_location?: string;
        tradeLicenseNumber: string;
        documents: {
            tradeLicense: string;
        };
        shop_address?: string;
        city?: string;
        post: string;
        business_hours: string;
        shop_contact_number: string;
        shop_photo_logo: string;
        vendor_logo: string;
        geo_location: string;

    };
};



export type VerifyType = {
    PENDING: 'pending';
    APPROVED: 'approved';
    REJECTED: 'rejected';

}


export type IcreatePriorty = {

    brands: [
        { brandId: string }
    ],

    authorised_brands: [
        { brandId: string }
    ],
    typeOfTyers: string[],

    paymentMethod: string,
    averageMonthlyVolume: number,
    creditDays: string

}






export type IcreateUser = {

    accountDetails: {

        userName: string,
        email: string,
        phoneNumber: string,
        imgUrl: string,
        designation: string,
        language: string[],
        role: string

    },

    businessDetails: {

        shop_name?: string;
        business_name: string;
        email: string;
        phoneNumber: string;
        location?: string;
        business_address?: string;
        business_area?: string;
        business_type?: string;
        shop_location?: string;
        tradeLicenseNumber: string;
        documents: {
            tradeLicense: string;
        };
        shop_address?: string;
        city?: string;
        post: string;
        business_hours: string;
        shop_contact_number: string;
        shop_photo_logo: string;
        geo_location: string;

    },

    preferencesDetails: {

        brands: [
            { brandId: ObjectId }
        ],

        authorised_brands: [
            { brandId: ObjectId }
        ],

        typeOfTyers: string[],
        pymentMethod: string,
        averageMonthlyVolume: number

    },


}