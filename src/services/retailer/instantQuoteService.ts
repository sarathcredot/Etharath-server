
import { assert } from "console"
import { InstantQuote } from "../../models/instantQuote"
import { IInstantQuote } from "../../types/instantQuote"
import { ProductStockVender } from "../../models/product"
import mongoose, { Mongoose, ObjectId, PipelineStage } from "mongoose"
import { GetallArrgu } from "../../types/product"
import { lookup } from "dns"
import path from "path"
import { $ZodAny } from "zod/v4/core/schemas.cjs"
import { StockStatus } from "../../utils/constants"


export const instantQuoteService = {


    CreateInstantQuote: (userId: any, data: IInstantQuote) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check is this products are available

                // data.productDetail.forEach(async (product) => {

                //     const productExist: any = await ProductStockVender.findById(product.productId)

                //     if (!productExist) {

                //         throw new Error(`Product not found`)
                //     } else {

                //         if (productExist?.status !== "Available") {
                //             throw new Error(`Product is not available`)
                //         }

                //         if (productExist?.isSuspend) {
                //             throw new Error(`Product is suspended`)
                //         }

                //     }
                // })

                // create instant quote

                const instantQuoteData = new InstantQuote({
                    ...data,
                    quoteType: "instant",
                    createdBy: userId
                })
                const result = await instantQuoteData.save()

                resolve(result)


            } catch (error: any) {

                reject(error?.message)
            }
        })
    },

    CreateOfficialQuote: (userId: any, data: IInstantQuote) => {

        return new Promise(async (resolve, reject) => {

            try {

                // // check is this products are available

                // data.productDetail.forEach((product) => {

                //     const productExist: any = ProductStockVender.findById(product.productId)

                //     if (!productExist) {

                //         throw new Error(`Product not found`)
                //     } else {

                //         if (productExist?.status !== "Available") {
                //             throw new Error(`Product is not available`)
                //         }

                //         if (productExist?.isSuspend) {
                //             throw new Error(`Product is suspended`)
                //         }

                //     }
                // })

                // create official quote

                const officialQuoteData = new InstantQuote({
                    ...data,
                    quoteType: "official",
                    createdBy: userId
                })
                const result = await officialQuoteData.save()

                resolve(result)


            } catch (error: any) {

                reject(error?.message)
            }
        })
    },

    getAllQuotes: (userId: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { createdBy: new mongoose.Types.ObjectId(userId) };

                if (data.filter) {

                    query.quoteType = data.filter
                }
                if (data.search) {
                    query.$or = [
                        {
                        "quoteDetails.quoteNumber": {
                            $regex: data.search,
                            $options: "i",
                        },
                        },
                        {
                        "customerDetails.fullName": {
                            $regex: data.search,
                            $options: "i",
                        },
                        },
                    ];
                }

                const skip = (data.page - 1) * data.limit;

                // const pipeline = [
                //     { $match: query },

                //     // 1. Unwind productDetail array
                //     {
                //         $unwind: {
                //             path: "$productDetail",
                //             preserveNullAndEmptyArrays: true,
                //         },
                //     },

                //     // 2. Lookup ProductStocksVendor
                //     {
                //         $lookup: {
                //             from: "productstocksvenders",
                //             localField: "productDetail.productId",
                //             foreignField: "_id",
                //             as: "stockDetails",
                //         },
                //     },
                //     {
                //         $unwind: {
                //             path: "$stockDetails",
                //             preserveNullAndEmptyArrays: true,
                //         },
                //     },

                //     // // 3. Lookup Product
                //     {
                //         $lookup: {
                //             from: "products",
                //             localField: "stockDetails.productId",
                //             foreignField: "_id",
                //             as: "productDetails",
                //         },
                //     },
                //     {
                //         $unwind: {
                //             path: "$productDetails",
                //             preserveNullAndEmptyArrays: true,
                //         },
                //     },

                //     // // 4. Lookup Brand
                //     {
                //         $lookup: {
                //             from: "brands",
                //             localField: "productDetails.brand",
                //             foreignField: "_id",
                //             as: "brandDetails",
                //         },
                //     },
                //     {
                //         $unwind: {
                //             path: "$brandDetails",
                //             preserveNullAndEmptyArrays: true,
                //         },
                //     },

                //     // 5. Group back productDetail array
                //     {
                //         $group: {
                //             _id: "$_id",
                //             createdBy: { $first: "$createdBy" },
                //             quoteDetails: { $first: "$quoteDetails" },
                //             customerDetails: { $first: "$customerDetails" },
                //             serviceDetails: { $first: "$serviceDetails" },
                //             paymentDetails: { $first: "$paymentDetails" },
                //             quoteType: { $first: "$quoteType" },
                //             createdAt: { $first: "$createdAt" },
                //             updatedAt: { $first: "$updatedAt" },

                //             productDetail: {
                //                 $push: {
                //                     productId: "$productDetail.productId",
                //                     price: "$productDetail.price",
                //                     quantity: "$productDetail.quantity",
                //                     tax: "$productDetail.tax",
                //                     totalAmount: "$productDetail.totalAmount",
                //                     stockDetails: { $ifNull: ["$stockDetails", null] },
                //                     productDetails: { $ifNull: ["$productDetails", null] },
                //                     brandDetails: { $ifNull: ["$brandDetails", null] },
                //                 },
                //             },
                //         },
                //     },
                // ];

                const pipeline: PipelineStage[] = [
                { $match: query },

                {
                    $unwind: {
                    path: "$productDetail",
                    preserveNullAndEmptyArrays: true,
                    },
                },

                {
                    $lookup: {
                    from: "productstocksvenders",
                    localField: "productDetail.productId",
                    foreignField: "_id",
                    as: "stockDetails",
                    },
                },

                {
                    $unwind: {
                    path: "$stockDetails",
                    preserveNullAndEmptyArrays: true,
                    },
                },

                {
                    $lookup: {
                    from: "products",
                    localField: "stockDetails.productId",
                    foreignField: "_id",
                    as: "productDetails",
                    },
                },

                {
                    $unwind: {
                    path: "$productDetails",
                    preserveNullAndEmptyArrays: true,
                    },
                },

                {
                    $lookup: {
                    from: "brands",
                    localField: "productDetails.brand",
                    foreignField: "_id",
                    as: "brandDetails",
                    },
                },

                {
                    $unwind: {
                    path: "$brandDetails",
                    preserveNullAndEmptyArrays: true,
                    },
                },

                {
                    $group: {
                    _id: "$_id",
                    createdAt: { $first: "$createdAt" },
                    quoteDetails: { $first: "$quoteDetails" },
                    customerDetails: { $first: "$customerDetails" },
                    serviceDetails: { $first: "$serviceDetails" },
                    paymentDetails: { $first: "$paymentDetails" },
                    quoteType: { $first: "$quoteType" },
                    
                    productDetail: {
                        $push: {
                            productId: "$productDetail.productId",
                            price: "$productDetail.price",
                            quantity: "$productDetail.quantity",
                            tax: "$productDetail.tax",
                            totalAmount: "$productDetail.totalAmount",
                            stockDetails: { $ifNull: ["$stockDetails", null] },
                            productDetails: { $ifNull: ["$productDetails", null] },
                            brandDetails: { $ifNull: ["$brandDetails", null] },
                        },
                    },
                    pdf:{ $first: "$pdf" },
                    },
                },
                ];

                const dataPipeline:PipelineStage[] = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: data.limit },
                ];

                const countPipeline = [
                    ...pipeline,
                    { $count: "totalCount" },
                ];

                const [quotes, countResult] = await Promise.all([
                    InstantQuote.aggregate(dataPipeline),
                    InstantQuote.aggregate(countPipeline),
                ]);

                const totalCount = countResult.length > 0 ? countResult[0].totalCount : 0;

                const result = {
                    quotes,
                    totalCount,
                    currentPage: data.page,
                    totalPages: Math.ceil(totalCount / data.limit),
                };

                resolve(result)

            } catch (error: any) {

                reject(error?.message||error)
            }
        })
    },

    getUserDetails: (userId: any) => {
        return new Promise(async (resolve, reject) => {

            try {

                const result = await InstantQuote.aggregate([
                    {
                        $match: {
                            createdBy: new mongoose.Types.ObjectId(userId)
                        }
                    },
                    {
                        $group: {
                            _id: "$createdBy",
                            customers: {
                                $addToSet: "$customerDetails"
                            }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            createdBy: "$_id",
                            customers: 1
                        }
                    }
                ]);

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }
        })
    },

    getAllProduct: () => {

        return new Promise(async (resolve, reject) => {

            try {


                let query: any = { status: StockStatus.AVAILABLE, isSuspend: false };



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
                            let: { vendorId: "$vendorDetails._id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$vendorId"] }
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

                // if (search) {
                //     pipeline.push({
                //         $match: {
                //             "productDetails.productName": { $regex: search, $options: "i" }
                //         }
                //     });

                // }


                // if (filter?.brands && filter?.brands?.length > 0) {

                //     const objectIds = filter.brands.map((id: string) => new mongoose.Types.ObjectId(id))
                //     pipeline.push({
                //         $match: {
                //             "productDetails.brand": { $in: objectIds }
                //         }
                //     });
                // }

                // if (filter?.years && filter?.years?.length > 0) {

                //     const objectIds = filter.years.map((id: string) => new mongoose.Types.ObjectId(id))
                //     pipeline.push({
                //         $match: {
                //             "productDetails.yearOfManufacturer": { $in: objectIds }
                //         }
                //     });
                // }

                // if (filter?.location && filter?.location?.length > 0) {

                //     pipeline.push({
                //         $match: {
                //             "kycDetails.shop_location": { $in: filter?.location }
                //         }
                //     })
                // }


                // if (filter?.lowToHigh) {
                //     pipeline.push({ $sort: { price: 1 } });

                // }

                // if (filter?.highToLow) {
                //     pipeline.push({ $sort: { price: -1 } });

                // }

                // if (filter?.lastUpdated) {

                //     pipeline.push({ $sort: { updatedAt: -1 } });
                // }

                // if (filter?.bestselling) {

                //     pipeline.push({ $sort: { soldCount: -1, createdAt: -1 } });
                // }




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
                    // { $limit: limit }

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
                    // currentPage: page,
                    // totalPages: Math.ceil(total / limit),
                    message: "Products fetched successfully",
                });




            } catch (error: any) {
                console.log(error)

                console.log(error.message)
                reject(error.message)
            }

        })
    }



}