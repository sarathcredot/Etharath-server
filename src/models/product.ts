
import { IProductType } from "../types/product"
import { Schema, ObjectId, model } from "mongoose"
import { VERIFY_STATUS } from "../utils/constants"
import { boolean } from "zod"





const productSchema = new Schema<IProductType>({

    productName: {
        type: String,
        required: true
    },
    brand: {

        type: Schema.Types.ObjectId,
        ref: "Brand",
        required: true
    },
    priority: {
        type: Number
    },
    category: {

        type: String,
    },
    imageUrl: [

        {
            type: String,
            required: true
        }
    ],

    mrp: {

        type: Number,
        default: 0
    },

    origin: {

        type: Schema.Types.ObjectId,
        required: true
    },
    yearOfManufacturer: {

        type: Schema.Types.ObjectId,
        required: true
    },
    width: {
        type: Number,
        // required: true

    },
    height: {
        type: Number,
        // required: true

    },
    size: {

        type: String,
        // required: true

    },
    description: {

        type: String
    },
    features: [
        {
            type: String
        }
    ],
    isVerified: {
        type: String,
        default: VERIFY_STATUS.PENDING
    },
    isSuspend: {
        type: Boolean,
        default: false
    },
    createdBY: {

        type: Schema.Types.ObjectId,
        // required: true,

    },
    vendorRequested: {

        type: Boolean,
        default: false
    },
    addToList: {
        type: Boolean,
        default: false
    }
},
    {
        timestamps: true, // <-- adds createdAt and updatedAt
    }

)


const ProductStocksSchema = new Schema({

    productId: {

        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    requestedBy: {

        type: Schema.Types.ObjectId,
        required: true

    },

    availableWarehouses: [
        {
            warehouseId: {

                type: Schema.Types.ObjectId,
                ref: "Warehouse",

            },
            stock: {

                type: Number,
                default: 0

            },
            status: {
                type: Boolean,
                default: false
            }

        }
    ],

    stock: {
        type: String,
        default: 1,

    },
    location: {

        type: String,

    },

    price_normal_customer: {

        type: Number,
        default: 0

    },

    price_loyal_customer: {

        type: Number,
        default: 0

    },
    priceHidden: {
        type: Boolean,
        default: false
    },

    soldCount: {
        type: Number,
        default: 0
    },

    warranty_type: {
        type: String,
        enum: ["year", "month"],
        required: true,
    },

    warrantyPeriod: {

        type: Number,
        required: true
    },

    description: {

        type: String
    },

    status: {
        type: String,
        enum: ["Available", "Out of Stock", "Unavailable"],
        default: "Available"
    },

    isSuspend: {

        type: Boolean,
        default: false

    },
    ProductOffer: {
        type: Schema.Types.ObjectId,
        ref: "ProductOffer",
    }
},

    {
        timestamps: true
    }

)



export const Product = model<IProductType>("Product", productSchema)

export const ProductStockVender = model("ProductStocksVender", ProductStocksSchema)