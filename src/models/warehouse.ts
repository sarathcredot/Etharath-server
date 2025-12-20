

import { Schema, model, Document, ObjectId } from 'mongoose';




export type IWarehouse = Document & {

    vendorId: ObjectId;
    shop_name: string;
    shop_photo_logo: string;
    location: string;
    address: string;
    issuspended?: boolean;

}



const warehouseSchema = new Schema<IWarehouse>({

    vendorId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    shop_name: {
        type: String,
        required: true
    },

    shop_photo_logo: {
        type: String,
        required: true
    },
        
    location: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    issuspended: {
        type: Boolean,
        default: false
    },


}, { timestamps: true }
)


export const Warehouse = model<IWarehouse>('Warehouse', warehouseSchema);