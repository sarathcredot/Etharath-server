

import { Claim } from "../../models/claim"
import { Product, ProductStockVender } from "../../models/product"
import { Order } from "../../models/order"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose"




export const warehouseService = {

    getAllOrder: (warehouseId: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {

            try {
                const query: any = { waerehouseId: new mongoose.Types.ObjectId(warehouseId) }

                const skip = (data.page - 1) * data.limit;

                if (data.search) {

                    query.$or = [
                        { orderId: { $regex: data.search, $options: 'i' } },

                    ];
                }

                const [orders, total] = await Promise.all([

                    Order.aggregate([

                        {
                            $match: query
                        },

                        {
                            $lookup: {
                                from: "users",
                                localField: "userId",
                                foreignField: "_id",
                                as: "userDetails"

                            }
                        },
                        {
                            $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true }
                        },

                        {
                            $lookup: {
                                from: "productstocksvenders",
                                localField: "stockIdByVendor",
                                foreignField: "_id",
                                as: "stockDetails"
                            }
                        },
                        {
                            $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true }
                        },

                        {
                            $lookup: {
                                from: "products",
                                localField: "stockDetails.productId",
                                foreignField: "_id",
                                as: "productDetails"

                            }
                        },

                        {
                            $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $lookup: {
                                from: "brands",
                                localField: "productDetails.brand",
                                foreignField: "_id",
                                as: "brandDetails"

                            }
                        },
                        {
                            $unwind: { path: "$brandDetails", preserveNullAndEmptyArrays: true }
                        },

                        {
                            $lookup: {
                                from: "attributes",
                                let: { originId: "$productDetails.origin" },
                                pipeline: [
                                    { $unwind: "$origin" },
                                    {
                                        $match: {
                                            $expr: { $eq: ["$origin._id", "$$originId"] }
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
                                            $expr: { $eq: ["$yearOfManufacturer._id", "$$yearId"] }
                                        }
                                    },
                                    { $project: { _id: 0, yearOfManufacturer: 1 } }
                                ],
                                as: "yearOfManufacturerDetails"
                            }
                        },
                        {
                            $unwind: { path: "$yearOfManufacturerDetails", preserveNullAndEmptyArrays: true }
                        },

                        {
                            $unwind: { path: "$originDetails", preserveNullAndEmptyArrays: true }
                        },

                        {
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: data.limit
                        }

                    ]),

                    Order.countDocuments(query),

                ])


                resolve({
                    result: orders,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Order fetched successfully",
                });



            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllClaims: (warehouseId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = {
                    waerehouseId: new mongoose.Types.ObjectId(warehouseId)
                };

                if (data.status) {
                    query.status = data.status;
                }

                if (data.search) {
                    query.claimId = { $regex: data.search, $options: "i" };
                }

                if (data.startDate) {

                    query.createdAt = { $gte: new Date(data.startDate) };
                }

                if (data.endDate) {

                    query.createdAt = { $lte: new Date(data.endDate) };
                }


                // chekc this api access vendor employee and find his allow warehouse orders only 



                const skip = (data.page - 1) * data.limit;

                let pipeline = [

                    {
                        $match: query
                    },
                    {
                        $lookup: {
                            from: "orders",
                            localField: "orderId",
                            foreignField: "_id",
                            as: "orderDetails"
                        }
                    },
                    {
                        $unwind: "$orderDetails"
                    },
                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "orderDetails.stockIdByVendor",
                            foreignField: "_id",
                            as: "stockDetails"
                        }
                    },
                    {
                        $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true }
                    },

                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails"

                        }
                    },

                    {
                        $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true }
                    },

                    {
                        $lookup: {
                            from: "users",
                            localField: "userId",
                            foreignField: "_id",
                            as: "userDetails",
                        }
                    },
                    {
                        $lookup: {
                            from: "temporaryusers",
                            localField: "userId",
                            foreignField: "_id",
                            as: "tempUserDetails",
                        }
                    },

                    {
                        $addFields: {
                            userDetails: {
                                $cond: {
                                    if: { $gt: [{ $size: "$userDetails" }, 0] },
                                    then: { $arrayElemAt: ["$userDetails", 0] },
                                    else: { $arrayElemAt: ["$tempUserDetails", 0] }
                                }
                            }
                        }
                    },


                ]

                // Sort + paginate
                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: data.limit },
                ];

                // Count pipeline
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];



                const [cliams, countResult] = await Promise.all([

                    Claim.aggregate(dataPipeline as any),

                    Claim.aggregate(countPipeline)
                ])

                const total = countResult?.[0]?.total || 0;



                resolve({

                    result: cliams,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Claims fetched successfully",

                })

            } catch (error: any) {

                reject(error.message);
            }
        })
    },

    getAllProductS: (warehouseId: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                const { search, status, limit, page } = data;

                const skip = (page - 1) * limit;

                const matchQuery: any = {

                    availableWarehouses: {
                        $elemMatch: {
                            warehouseId: new mongoose.Types.ObjectId(warehouseId),
                        }

                    }
                };

                // Optional product status filter
                if (status) {
                    matchQuery.status = status;
                }

                const searchMatch =
                    data.search
                        ? {
                            $or: [
                                { "product.productName": { $regex: data.search, $options: "i" } },
                                { "product.width": { $regex: data.search, $options: "i" } },
                                { "product.height": { $regex: data.search, $options: "i" } },
                                { "product.size": { $regex: data.search, $options: "i" } },
                            ],
                        }
                        : {};

                const pipeline = [
                    { $match: matchQuery },

                    {
                        $lookup: {
                            from: "products",
                            localField: "productId",
                            foreignField: "_id",
                            as: "productDetails"
                        }
                    },
                    { $unwind: "$productDetails" },
                    ...(search ? [{ $match: searchMatch }] : []),


                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },
                ];


                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: data.limit },


                ]

                // Count pipeline
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];


                const [products, countResult] = await Promise.all([

                    ProductStockVender.aggregate(dataPipeline as any),

                    ProductStockVender.aggregate(countPipeline)
                ])

                const total = countResult?.[0]?.total || 0;


                console.log("w stock", products)

                resolve({

                    result: products,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Claims fetched successfully",

                })






            } catch (error: any) {
                reject(error.message);
            }
        });
    }



}