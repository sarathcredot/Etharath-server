

import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { Order } from "../../models/order"
import mongoose from "mongoose"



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

                const [orders, total,overview] = await Promise.all([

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
                            $match:{
                                userId:new mongoose.Types.ObjectId(userId),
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
                    count:overview[0],
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Order fetched successfully",
                });


            } catch (error: any) {

                reject(error.message)
            }
        })
    }



}