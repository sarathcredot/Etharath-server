

import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { Order } from "../../models/order"
import mongoose from "mongoose"
import { Claim } from "../../models/claim"



export const adminRetailerServices = {

    getRetailerAllOrders: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { userId: new mongoose.Types.ObjectId(userId) }

                const skip = (data.page - 1) * data.limit;

                if (data.search) {

                    query.$or = [
                        { orderId: { $regex: data.search, $options: 'i' } },

                    ];
                }

                if (data?.status && data?.status !== "all") {

                    query.status = data?.status

                }



                const [orders, total, overview] = await Promise.all([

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
                            $unwind: "$userDetails"
                        },
                        {
                            $lookup: {
                                from: "users",
                                localField: "vendorId",
                                foreignField: "_id",
                                as: "vendorDetails"

                            }
                        },
                        {
                            $unwind: "$vendorDetails"
                        },
                        {
                            $lookup: {
                                from: "kycs",
                                localField: "vendorId",
                                foreignField: "createdBy",
                                as: "kycDetails"

                            }
                        },
                        {
                            $unwind: "$kycDetails"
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
                            $unwind: "$stockDetails"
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
                            $unwind: "$productDetails"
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
                            $unwind: "$brandDetails"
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
                    Order.aggregate([
                        {
                            $match: {
                                userId: new mongoose.Types.ObjectId(userId),
                            }
                        },
                        {
                            $facet: {
                                delivered: [
                                    { $match: { status: "delivered" } },
                                    { $count: "total" },
                                ],
                                pending: [
                                    { $match: { status: "pending" } },
                                    { $count: "total" },
                                ],
                                in_progress: [
                                    { $match: { status: "in-progress" } },
                                    { $count: "total" },
                                ],
                                cancelled: [
                                    { $match: { status: "cancelled" } },
                                    { $count: "total" },
                                ],
                            },
                        },
                    ])
                ])
                console.log(overview)

                resolve({
                    result: orders,
                    total,
                    count: overview[0],
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Order fetched successfully",
                });


            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getRetailerUnderAllClaim: async (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {

                const query: any = {
                    userId: new mongoose.Types.ObjectId(userId)
                };

                if (data?.status && data?.status !== "all") {

                    query.status = data?.status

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
                    // order details

                    {
                        $lookup: {
                            from: "orders",
                            localField: "orderId",
                            foreignField: "_id",
                            as: "orderDetails"
                        }
                    },

                    {
                        $lookup: {
                            from: "temporaryorders",
                            localField: "orderId",
                            foreignField: "_id",
                            as: "tempOrderDetails"
                        }
                    },

                    {
                        $addFields: {
                            orderDetails: {
                                $cond: {
                                    if: { $gt: [{ $size: "$orderDetails" }, 0] },
                                    then: { $arrayElemAt: ["$orderDetails", 0] },
                                    else: { $arrayElemAt: ["$tempOrderDetails", 0] }
                                }
                            }
                        }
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
                            from: "kycs",
                            localField: "stockDetails.requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails"
                        }
                    },
                    {
                        $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true }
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
        });
    },



}