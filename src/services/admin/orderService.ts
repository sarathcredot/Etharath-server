

import mongoose from "mongoose"
import { Order } from "../../models/order"
import { GetallArrgu } from "../../types/product"




export const adminOrderService = {


    getAllOrders: (data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {


            try {

                const query: any = {}

                if (data.search) {

                    query.$or = [
                        { orderId: { $regex: data.search, $options: 'i' } },
                    ]
                }

                if (data.status) {

                    query.status = data.status
                }


                const skip = (data.page - 1) * data.limit;

                const [orders, total] = await Promise.all([
                    Order.aggregate([
                        {
                            $match: query
                        },
                        {
                            $lookup: {
                                from: "products",
                                localField: "productId",
                                foreignField: "_id",
                                as: "productDetails"
                            }
                        },
                        {
                            $lookup: {
                                from: "brand",
                                localField: "productDetails.brand",
                                foreignField: "_id",
                                as: "brandDetails"
                            }
                        },
                        {
                            $unwind: "$brandDetails"
                        },
                        {
                            $unwind: "$productDetails"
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

                        // warehouse lookup

                        {
                            $lookup: {
                                from: "warehouses",
                                localField: "warehouseId",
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
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: data.limit

                        }
                    ]),
                    Order.countDocuments(query)
                ]);

                resolve({

                    result: orders,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Orders fetched successfully",

                });





            } catch (error: any) {

                reject(error.message)

            }

        })
    },

    getOrderById: (orderId: any) => {
        return new Promise(async (resolve, reject) => {
            try {
                const order = await Order.aggregate([

                    {
                        $match: { _id: new mongoose.Types.ObjectId(orderId) }
                    },

                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "stockIdByVendor",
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
                            from: "kycs",
                            localField: "vendorId",
                            foreignField: "createdBy",
                            as: "vendorDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$vendorDetails",
                            preserveNullAndEmptyArrays: true,
                        },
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
                        $unwind: {
                            path: "$productDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },
                    {
                        $lookup: {
                            from: "brand",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$brandDetails",
                            preserveNullAndEmptyArrays: true,
                        },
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
                        $unwind: {
                            path: "$userDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },

                     {
                        $lookup: {
                            from: "kycs",
                            localField: "userId",
                            foreignField: "createdBy",
                            as: "userDetailsKyc"
                        }
                    },
                    {
                        $unwind: {
                            path: "$userDetailsKyc",
                            preserveNullAndEmptyArrays: true,
                        },
                    },

                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "warehouseId",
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

                ])
                if (!order) {
                    throw new Error("Order not found");
                }
                resolve(order[0]);
            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    updateOrderStatus: (orderId: any, status: string, assignedTo: any) => {
        return new Promise(async (resolve, reject) => {
            try {


                const updateFields: any = {
                    status: status
                };

                // if (status === "in-progress") {

                //     // if (!assignedTo) {
                //     //     throw new Error("Assigned to sales agent is required for in-progress status");
                //     // }

                //     updateFields.assignedToSalesAgent = assignedTo;
                //     updateFields
                // }

                if (status === "delivered") {
                    updateFields.deliveryDate = new Date();
                }
                if (status === "cancelled") {
                    updateFields.cancelledDate = new Date();
                }


                const updatedOrder = await Order.findByIdAndUpdate(orderId, {

                    $set: updateFields
                },
                    {
                        new: true,
                    }
                );
                if (!updatedOrder) {
                    throw new Error("Order not found");
                }
                resolve(updatedOrder);

            } catch (error: any) {

                reject(error.message);

            }
        });
    }


}




