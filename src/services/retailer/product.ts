

import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { VERIFY_STATUS, StockStatus } from "../../utils/constants"
import { Brand } from "../../models/brand";

import mongoose, { Schema, model, Document, ObjectId } from 'mongoose';


export type ArrguType = {

    search: any,
    status?: any,
    page: number,
    limit: number,
    filter: any
}

export const retailerProductService = {

    // getAllProduct: ({ search, page, limit, filter }: ArrguType) => {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             let query: any = { isVerified: VERIFY_STATUS.APPROVED, isSuspend: false };

    //             if (search) {
    //                 query.$or = [
    //                     { productName: { $regex: search, $options: "i" } },
    //                     { category: { $regex: search, $options: "i" } },
    //                 ];
    //             }

    //             if (filter.brands && filter.brands.length > 0) {

    //                 const objectIds = filter.brands.map((id: string) => new mongoose.Types.ObjectId(id))
    //                 query.brand = { $in: objectIds };
    //             }

    //             if (filter.years && filter.years.length > 0) {

    //                 const objectIds = filter.years.map((id: string) => new mongoose.Types.ObjectId(id))
    //                 query.yearOfManufacturer = { $in: objectIds };
    //             }

    //             const skip = (page - 1) * limit;

    //             // Common aggregation pipeline for both products and total count
    //             const productsPipeline: any[] = [
    //                 { $match: query },

    //                 // Lookup brand
    //                 {
    //                     $lookup: {
    //                         from: "brands",
    //                         localField: "brand",
    //                         foreignField: "_id",
    //                         as: "brand",
    //                     },
    //                 },
    //                 { $unwind: "$brand" },

    //                 // Lookup origin with status filter
    //                 {
    //                     $lookup: {
    //                         from: "attributes",
    //                         let: { originId: "$origin" },
    //                         pipeline: [
    //                             { $unwind: "$origin" },
    //                             {
    //                                 $match: {
    //                                     $expr: {
    //                                         $and: [
    //                                             { $eq: ["$origin._id", "$$originId"] },
    //                                             { $eq: ["$origin.status", true] }
    //                                         ]
    //                                     }
    //                                 }
    //                             },
    //                             { $project: { _id: 0, origin: 1 } }
    //                         ],
    //                         as: "originDetails"
    //                     }
    //                 },

    //                 // Lookup yearOfManufacturer with status filter
    //                 {
    //                     $lookup: {
    //                         from: "attributes",
    //                         let: { yearId: "$yearOfManufacturer" },
    //                         pipeline: [
    //                             { $unwind: "$yearOfManufacturer" },
    //                             {
    //                                 $match: {
    //                                     $expr: {
    //                                         $and: [
    //                                             { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
    //                                             { $eq: ["$yearOfManufacturer.status", true] }
    //                                         ]
    //                                     }
    //                                 }
    //                             },
    //                             { $project: { _id: 0, yearOfManufacturer: 1 } }
    //                         ],
    //                         as: "yearOfManufacturerDetails"
    //                     }
    //                 },

    //                 // Exclude products where either attribute is inactive
    //                 {
    //                     $match: {
    //                         originDetails: { $ne: [] },
    //                         yearOfManufacturerDetails: { $ne: [] }
    //                     }
    //                 },

    //                 { $unwind: "$originDetails" },
    //                 { $unwind: "$yearOfManufacturerDetails" }
    //             ];


    //             if (filter.lowToHigh) {
    //                 productsPipeline.push({ $sort: { mrp: 1 } });

    //             }

    //             if (filter.highToLow) {
    //                 productsPipeline.push({ $sort: { mrp: -1 } });

    //             }

    //             if (filter.lastUpdated) {

    //                 productsPipeline.push({ $sort: { updatedAt: -1 } });
    //             }

    //             if (filter.bestselling) {


    //             }





    //             // Fetch paginated products
    //             const productsPromise = Product.aggregate([
    //                 ...productsPipeline,
    //                 { $sort: { createdAt: -1 } },
    //                 { $skip: skip },
    //                 { $limit: limit }
    //             ]);

    //             // Fetch total count after all filters
    //             const countPromise = Product.aggregate([
    //                 ...productsPipeline,
    //                 { $count: "total" }
    //             ]);

    //             const [products, countResult] = await Promise.all([productsPromise, countPromise]);
    //             const total = countResult[0]?.total || 0;

    //             resolve({
    //                 result: products,
    //                 total,
    //                 currentPage: page,
    //                 totalPages: Math.ceil(total / limit),
    //                 message: "Products fetched successfully",
    //             });

    //         } catch (error) {
    //             reject({ message: "Failed to fetch products", error });
    //         }
    //     });
    // },


    getAllProductStock: ({ search, page, limit, filter }: ArrguType) => {
        console.log({ search, page, limit, filter })
        return new Promise(async (resolve, reject) => {

            try {


                let query: any = { status: StockStatus.AVAILABLE, isSuspend: false };

                const pipelineOld: any[] = [

                    { $match: query },

                    // product lookup

                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        // isVerified: VERIFY_STATUS.APPROVED,
                                        isSuspend: false
                                    }
                                }
                            ],
                            as: "productDetails"
                        }
                    },
                    { $unwind: "$productDetails" },

                    // brand lookup

                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

                    // attribute lookup

                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$origin._id", "$$originId"] },
                                                { $eq: ["$origin.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, origin: 1 } }
                            ],
                            as: "originDetails"
                        }
                    },

                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                                { $eq: ["$yearOfManufacturer.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } }
                            ],
                            as: "yearOfManufacturerDetails"
                        }
                    },
                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" },

                    // vendor  lookup

                    // {
                    //     $lookup: {
                    //         from: "kycs",
                    //         localField: "requestedBy",
                    //         foreignField: "createdBy",
                    //         as: "vendorDetails",
                    //     },
                    // },

                    // { $unwind: "$vendorDetails" },

                    //  vendor location 

                    // {
                    //     $lookup: {
                    //         from: "kycs", // your KYC collection
                    //         let: { vendorId: "$createdBy" },
                    //         pipeline: [
                    //             {
                    //                 $match: {
                    //                     $expr: { $eq: ["$createdBy", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                    //                 }
                    //             },
                    //             { $project: { _id: 0, shop_location: 1, shop_name: 1, shop_photo_logo: 1, city: 1, post: 1, shop_address: 1 } } // select only need fields
                    //         ],
                    //         as: "kycDetails"
                    //     }
                    // },

                    // { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },


                    // warehouse lookup

                    {
                        $unwind: "$availableWarehouses"
                    },

                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$warehouseDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    {
                        $match: {
                            "warehouseDetails.issuspended": { $ne: true }
                        }
                    },

                    {
                        $lookup: {
                            from: "offers",
                            localField: "ProductOffer",
                            foreignField: "_id",
                            as: "productOfferDetails"
                        }
                    },

                    {
                        $unwind: { path: "$productOfferDetails", preserveNullAndEmptyArrays: true }
                    },

                ];


                const pipeline: any[] = [
                    { $match: query },

                    // ================= PRODUCT LOOKUP =================
                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        isSuspend: false
                                    }
                                }
                            ],
                            as: "productDetails"
                        }
                    },
                    { $unwind: "$productDetails" },

                    // ================= BRAND LOOKUP =================
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails"
                        }
                    },
                    { $unwind: "$brandDetails" },

                    // ================= ORIGIN LOOKUP =================
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$origin._id", "$$originId"] },
                                                { $eq: ["$origin.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, origin: 1 } }
                            ],
                            as: "originDetails"
                        }
                    },

                    // ================= YEAR LOOKUP =================
                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                                { $eq: ["$yearOfManufacturer.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } }
                            ],
                            as: "yearOfManufacturerDetails"
                        }
                    },

                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" },

                    // ================= VENDOR LOOKUP =================
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails"
                        }
                    },
                    { $unwind: "$vendorDetails" },

                    // ================= KYC LOOKUP =================
                    {
                        $lookup: {
                            from: "kycs",
                            let: { vendorId: "$vendorDetails.createdBy" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$createdBy", "$$vendorId"] }
                                    }
                                },
                                {
                                    $project: {
                                        _id: 0,
                                        // shop_location: 1,
                                        // shop_name: 1,
                                        // shop_photo_logo: 1,
                                        // city: 1,
                                        // post: 1,
                                        // shop_address: 1
                                    }
                                }
                            ],
                            as: "kycDetails"
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                    // ================= WAREHOUSE UNWIND =================
                    {
                        $unwind: "$availableWarehouses"
                    },

                    // ================= WAREHOUSE LOOKUP =================
                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$warehouseDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    // ================= WAREHOUSE FILTER =================
                    {
                        $match: {
                            "warehouseDetails.issuspended": { $ne: true }
                        }
                    },

                    // ================= OFFER LOOKUP =================
                    {
                        $lookup: {
                            from: "offers",
                            localField: "ProductOffer",
                            foreignField: "_id",
                            as: "productOfferDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$productOfferDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    // ================= FIX: BUILD WAREHOUSE OBJECT =================
                    {
                        $addFields: {
                            availableWarehouse: {
                                warehouseId: "$availableWarehouses.warehouseId",
                                stock: "$availableWarehouses.stock",
                                status: "$availableWarehouses.status",
                                warehouseDetails: "$warehouseDetails"
                            }
                        }
                    },

                    // ================= FIX: GROUP BACK =================
                    {
                        $group: {
                            _id: "$_id",

                            productId: { $first: "$productId" },
                            requestedBy: { $first: "$requestedBy" },

                            stock: { $first: "$stock" },
                            location: { $first: "$location" },
                            price_normal_customer: { $first: "$price_normal_customer" },
                            price_loyal_customer: { $first: "$price_loyal_customer" },
                            soldCount: { $first: "$soldCount" },

                            warranty_type: { $first: "$warranty_type" },
                            warrantyPeriod: { $first: "$warrantyPeriod" },
                            description: { $first: "$description" },

                            status: { $first: "$status" },
                            isSuspend: { $first: "$isSuspend" },
                            ProductOffer: { $first: "$ProductOffer" },

                            productDetails: { $first: "$productDetails" },
                            brandDetails: { $first: "$brandDetails" },
                            originDetails: { $first: "$originDetails" },
                            yearOfManufacturerDetails: { $first: "$yearOfManufacturerDetails" },
                            vendorDetails: { $first: "$vendorDetails" },
                            kycDetails: { $first: "$kycDetails" },
                            productOfferDetails: { $first: "$productOfferDetails" },

                            availableWarehouses: {
                                $push: "$availableWarehouse"
                            }
                        }
                    },

                    // ================= CLEAN NULL WAREHOUSES =================
                    {
                        $project: {
                            availableWarehouses: {
                                $filter: {
                                    input: "$availableWarehouses",
                                    as: "wh",
                                    cond: { $ne: ["$$wh.warehouseId", null] }
                                }
                            },
                            productId: 1,
                            requestedBy: 1,
                            stock: 1,
                            location: 1,
                            price_normal_customer: 1,
                            price_loyal_customer: 1,
                            soldCount: 1,
                            warranty_type: 1,
                            warrantyPeriod: 1,
                            description: 1,
                            status: 1,
                            isSuspend: 1,
                            ProductOffer: 1,
                            productDetails: 1,
                            brandDetails: 1,
                            originDetails: 1,
                            yearOfManufacturerDetails: 1,
                            vendorDetails: 1,
                            kycDetails: 1,
                            productOfferDetails: 1
                        }
                    }
                ];

                if (search) {
                    pipeline.push({
                        $match: {
                            "productDetails.productName": { $regex: search, $options: "i" }
                        }
                    });

                }


                if (filter?.brands && filter?.brands?.length > 0) {

                    const objectIds = filter.brands.map((id: string) => new mongoose.Types.ObjectId(id))
                    pipeline.push({
                        $match: {
                            "productDetails.brand": { $in: objectIds }
                        }
                    });
                }

                if (filter?.years && filter?.years?.length > 0) {

                    const objectIds = filter.years.map((id: string) => new mongoose.Types.ObjectId(id))
                    pipeline.push({
                        $match: {
                            "productDetails.yearOfManufacturer": { $in: objectIds }
                        }
                    });
                }

                if (filter?.location && filter?.location?.length > 0) {

                    pipeline.push({
                        $match: {
                            "kycDetails.shop_location": { $in: filter?.location }
                        }
                    })
                }


                if (filter?.lowToHigh) {
                    pipeline.push({ $sort: { price: 1 } });

                }

                if (filter?.highToLow) {
                    pipeline.push({ $sort: { price: -1 } });

                }

                if (filter?.lastUpdated) {

                    pipeline.push({ $sort: { updatedAt: -1 } });
                }

                if (filter?.bestselling) {

                    pipeline.push({ $sort: { soldCount: -1, createdAt: -1 } });
                }




                // const skip = (page - 1) * limit;

                const stockResult = ProductStockVender.aggregate([

                    ...pipeline,
                    {
                        $sort: {
                            "productDetails.priority": -1,
                            "brandDetails.priority": -1,
                            "originDetails.origin.priority": -1,
                            "yearOfManufacturerDetails.yearOfManufacturer.priority": -1,
                            createdAt: -1
                        }
                    },
                    // { $skip: skip },
                    { $limit: limit }

                ])



                const countPromise = ProductStockVender.aggregate([
                    ...pipeline,
                    { $count: "total" }
                ]);


                const [stocks, countResult] = await Promise.all([stockResult, countPromise]);
                const total = countResult[0]?.total || 0;

                resolve({
                    result: stocks,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Products fetched successfully",
                });




            } catch (error: any) {
                console.log(error)

                console.log(error.message)
                reject(error.message)
            }
        })

    },

    getStockById: (stockId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                // const pipeline: any[] = [

                //     { $match: { _id: new mongoose.Types.ObjectId(stockId) }},

                //     // product lookup

                //     {
                //         $lookup: {
                //             from: "products",
                //             let: { productId: "$productId" },
                //             pipeline: [
                //                 {
                //                     $match: {
                //                         $expr: { $eq: ["$_id", "$$productId"] },
                //                         isVerified: VERIFY_STATUS.APPROVED,
                //                         isSuspend: false
                //                     }
                //                 }
                //             ],
                //             as: "productDetails"
                //         }
                //     },
                //     { $unwind: "$productDetails" },

                //     // brand lookup

                //     {
                //         $lookup: {
                //             from: "brands",
                //             localField: "productDetails.brand",
                //             foreignField: "_id",
                //             as: "brandDetails",
                //         },
                //     },
                //     { $unwind: "$brandDetails" },

                //     // attribute lookup

                //     {
                //         $lookup: {
                //             from: "attributes",
                //             let: { originId: "$productDetails.origin" },
                //             pipeline: [
                //                 { $unwind: "$origin" },
                //                 {
                //                     $match: {
                //                         $expr: {
                //                             $and: [
                //                                 { $eq: ["$origin._id", "$$originId"] },
                //                                 { $eq: ["$origin.status", true] }
                //                             ]
                //                         }
                //                     }
                //                 },
                //                 { $project: { _id: 0, origin: 1 } }
                //             ],
                //             as: "originDetails"
                //         }
                //     },

                //     {
                //         $lookup: {
                //             from: "attributes",
                //             let: { yearId: "$productDetails.yearOfManufacturer" },
                //             pipeline: [
                //                 { $unwind: "$yearOfManufacturer" },
                //                 {
                //                     $match: {
                //                         $expr: {
                //                             $and: [
                //                                 { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                //                                 { $eq: ["$yearOfManufacturer.status", true] }
                //                             ]
                //                         }
                //                     }
                //                 },
                //                 { $project: { _id: 0, yearOfManufacturer: 1 } }
                //             ],
                //             as: "yearOfManufacturerDetails"
                //         }
                //     },

                //     { $unwind: "$originDetails" },
                //     { $unwind: "$yearOfManufacturerDetails" },

                //     // vendor  lookup

                //     {
                //         $lookup: {
                //             from: "users",
                //             localField: "requestedBy",
                //             foreignField: "_id",
                //             as: "vendorDetails",
                //         },
                //     },

                //     { $unwind: "$vendorDetails" },

                //     //  vendor location 

                //     {
                //         $lookup: {
                //             from: "kycs", // your KYC collection
                //             let: { vendorId: "$vendorDetails._id" },
                //             pipeline: [
                //                 {
                //                     $match: {
                //                         $expr: { $eq: ["$createdBy", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                //                     }
                //                 },
                //                 { $project: { _id: 0, shop_location: 1, shop_name: 1, shop_photo_logo: 1, city: 1, post: 1, shop_address: 1 } } // select only need fields
                //             ],
                //             as: "kycDetails"
                //         }
                //     },

                //     { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } }

                //     // warehouse lookup



                // ]


                const pipeline: any[] = [
                    { $match: { _id: new mongoose.Types.ObjectId(stockId) } },

                    // product lookup
                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        isVerified: VERIFY_STATUS.APPROVED,
                                        isSuspend: false,
                                    },
                                },
                            ],
                            as: "productDetails",
                        },
                    },
                    { $unwind: "$productDetails" },

                    {
                        $lookup: {
                            from: "offers",
                            localField: "ProductOffer",
                            foreignField: "_id",
                            as: "productOfferDetails"
                        }
                    },

                    {
                        $unwind: { path: "$productOfferDetails", preserveNullAndEmptyArrays: true }
                    },

                    // brand lookup
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

                    // origin attribute lookup
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$origin._id", "$$originId"] },
                                                { $eq: ["$origin.status", true] },
                                            ],
                                        },
                                    },
                                },
                                { $project: { _id: 0, origin: 1 } },
                            ],
                            as: "originDetails",
                        },
                    },

                    // yearOfManufacturer attribute lookup
                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                                { $eq: ["$yearOfManufacturer.status", true] },
                                            ],
                                        },
                                    },
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } },
                            ],
                            as: "yearOfManufacturerDetails",
                        },
                    },

                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" },

                    // vendor lookup
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails",
                        },
                    },
                    { $unwind: "$vendorDetails" },

                    // vendor KYC lookup
                    {
                        $lookup: {
                            from: "kycs", // your KYC collection
                            let: { vendorId: "$vendorDetails._id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$createdBy", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                                    }
                                },
                                { $project: { _id: 0 } } // select only need fields
                            ],
                            as: "kycDetails"
                        }
                    },

                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },


                    // ✅ warehouse lookup (newly added)
                    {
                        $unwind: {
                            path: "$availableWarehouses",
                            preserveNullAndEmptyArrays: true,
                        },
                    },
                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails",
                        },
                    },
                    {
                        $unwind: {
                            path: "$warehouseDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },
                    {
                        $match: {
                            $or: [
                                { "warehouseDetails.issuspended": { $ne: true } }, // only active warehouses
                                { warehouseDetails: { $eq: null } }, // also keep products if no warehouse
                            ],
                        },
                    },
                    {
                        $group: {
                            _id: "$_id",
                            productId: { $first: "$productId" },
                            requestedBy: { $first: "$requestedBy" },
                            productDetails: { $first: "$productDetails" },
                            brandDetails: { $first: "$brandDetails" },
                            originDetails: { $first: "$originDetails" },
                            yearOfManufacturerDetails: { $first: "$yearOfManufacturerDetails" },
                            vendorDetails: { $first: "$vendorDetails" },
                            kycDetails: { $first: "$kycDetails" },
                            availableWarehouses: {
                                $push: {
                                    warehouseId: "$availableWarehouses.warehouseId",
                                    stock: "$availableWarehouses.stock",
                                    warehouseDetails: "$warehouseDetails",
                                },
                            },
                        },
                    },
                    {
                        $addFields: {
                            totalActiveStock: {
                                $sum: "$availableWarehouses.stock",
                            },
                        },
                    },
                ];



                const result = await ProductStockVender.aggregate([...pipeline])

                resolve(result[0])

            } catch (error: any) {

                reject(error.message)
            }
        })

    },



    getRelatedStocks: (stockId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                const selectedStockData = await ProductStockVender.findById(stockId)

                let query: any = { requestedBy: new mongoose.Types.ObjectId(selectedStockData?.requestedBy), status: StockStatus.AVAILABLE, isSuspend: false };

                const pipeline: any[] = [

                    { $match: query },

                    // product lookup

                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        isVerified: VERIFY_STATUS.APPROVED,
                                        isSuspend: false
                                    }
                                }
                            ],
                            as: "productDetails"
                        }
                    },
                    { $unwind: "$productDetails" },

                    // // brand lookup

                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

                    // // attribute lookup

                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$origin._id", "$$originId"] },
                                                { $eq: ["$origin.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, origin: 1 } }
                            ],
                            as: "originDetails"
                        }
                    },

                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                                { $eq: ["$yearOfManufacturer.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } }
                            ],
                            as: "yearOfManufacturerDetails"
                        }
                    },

                    // // vendor  lookup

                    {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails",
                        },
                    },

                    { $unwind: "$vendorDetails" },

                    // //  vendor location 

                    {
                        $lookup: {
                            from: "kycs", // your KYC collection
                            let: { vendorId: "$vendorDetails._id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$createdBy", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                                    }
                                },
                                { $project: { _id: 0 } }],
                            as: "kycDetails"
                        }
                    },

                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },
                    { $unwind: { path: "$originDetails", preserveNullAndEmptyArrays: true } },
                    { $unwind: { path: "$yearOfManufacturerDetails", preserveNullAndEmptyArrays: true } }

                ]

                const stockResult = ProductStockVender.aggregate([

                    ...pipeline,
                    { $sort: { updatedAt: -1 } },
                    { $limit: 4 }

                ])

                const [stocks] = await Promise.all([stockResult]);

                console.log({ stockResult, stocks })

                resolve({
                    result: stocks,
                    message: "Products fetched successfully",
                });

            } catch (error: any) {

                reject(error.message)
            }
        })
    },






    getProductByID: (proId: string) => {
        return new Promise(async (resolve, reject) => {
            try {
                const product = await Product.aggregate([
                    {
                        $match: { _id: new mongoose.Types.ObjectId(proId), isVerified: VERIFY_STATUS.APPROVED, isSuspend: false }
                    },
                    {
                        $lookup: {
                            from: "brands",
                            localField: "brand",
                            foreignField: "_id",
                            as: "brand"
                        }
                    },
                    {
                        $unwind: "$brand"
                    }
                ]);

                if (product.length === 0) {
                    return resolve(null);
                }

                resolve(product[0]);
            } catch (error) {
                reject(error);
            }
        });
    },


    productStockDetailsById: (proId: any, page: number, limit: number) => {


        return new Promise(async (resolve, reject) => {


            try {

                const query = { productId: new mongoose.Types.ObjectId(proId), status: StockStatus.AVAILABLE, isSuspend: false }

                const skip = (page - 1) * limit;

                const [stock, total] = await Promise.all([

                    ProductStockVender.aggregate([

                        {
                            $match: query
                        },

                        {
                            $lookup: {
                                from: "kycs",
                                localField: "requestedBy",
                                foreignField: "createdBy",
                                as: "requestedBy"
                            }
                        },
                        {
                            $unwind: "$requestedBy"
                        },
                        {
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: limit
                        }
                    ]),

                    ProductStockVender.countDocuments(query)

                ])



                resolve({
                    result: stock,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Products stocks fetch successfully",
                });

            } catch (error: any) {

                reject(error);
            }
        })

    }


};