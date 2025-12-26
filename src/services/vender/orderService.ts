

import { Order } from "../../models/order"
import { OrderType } from "../../types/order"
import { Product, ProductStockVender } from "../../models/product"
import { GetallArrgu, } from "../../types/product"
import { USER_ROLES, VERIFY_STATUS } from "../../utils/constants"
import mongoose from "mongoose";





export const vendorOrderService = {

    // getAllMyOrders: (userId: any, { search, status, page, limit }: GetallArrgu) => {

    //     return new Promise(async (resolve, reject) => {


    //         try {
    //             console.log("user id", userId)

    //             let query: any = { vendorId: new mongoose.Types.ObjectId(userId) }

    //             if (search) {
    //                 query.$or = [
    //                     { orderId: { $regex: search, $options: 'i' } },
    //                 ];
    //             }

    //             if (status) {
    //                 query.status = status
    //             }

    //             const skip = (page - 1) * limit;

    //             const [orders, total] = await Promise.all([
    //                 Order.aggregate([
    //                     {
    //                         $match: query
    //                     },



    //                     {
    //                         $lookup: {
    //                             from: "productstockvenders",
    //                             localField: "stockIdByVendor",
    //                             foreignField: "_id",
    //                             as: "stockDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$stockDetails"
    //                     },

    //                     {
    //                         $lookup: {
    //                             from: "products",
    //                             localField: "stockDetails.productId",
    //                             foreignField: "_id",
    //                             as: "productDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$productDetails"
    //                     },


    //                     {
    //                         $lookup: {
    //                             from: "users",
    //                             localField: "userId",
    //                             foreignField: "_id",
    //                             as: "userDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$userDetails"
    //                     },

    //                     {
    //                         $lookup: {
    //                             from: "brands",
    //                             localField: "productDetails.brand",
    //                             foreignField: "_id",
    //                             as: "brandDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$brandDetails"
    //                     },



    //                     {
    //                         $sort: { createdAt: -1 }
    //                     },
    //                     {
    //                         $skip: skip
    //                     },
    //                     {
    //                         $limit: limit
    //                     }
    //                 ]),
    //                 Order.countDocuments(query)
    //             ]);




    //             resolve({

    //                 result: orders,
    //                 total,
    //                 currentPage: page,
    //                 totalPages: Math.ceil(total / limit),
    //                 message: "Orders fetched successfully",

    //             });



    //         } catch (error: any) {

    //             reject(error.message)

    //         }
    //     })

    // },

    getAllMyOrders: (userData: any, { search, status, page, limit, startDate, endDate }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {

                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }

                const baseMatch: any = {
                    vendorId: new mongoose.Types.ObjectId(String(id)),
                    isDelated: { $ne: true }
                };

                // chekc this api access vendor employee and find his allow warehouse orders only 

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE && userData?.allowWareHouse?.length !== 0) {
                    baseMatch.waerehouseId = {
                        $in: (userData?.allowWareHouse || []).map(
                            (wid: any) => new mongoose.Types.ObjectId(String(wid))
                        ),
                    };
                }

                if (status) baseMatch.status = status;

                if (startDate) {

                    baseMatch.createdAt = { $gte: new Date(startDate) };
                }

                if (endDate) {

                    baseMatch.createdAt = { $lte: new Date(endDate) };
                }

                const skip = (page - 1) * limit;

                // Base pipeline
                const pipeline: any[] = [
                    { $match: baseMatch },

                    // Product details
                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "stockIdByVendor",
                            foreignField: "_id",
                            as: "stockDetails",
                        },
                    },
                    { $unwind: "$stockDetails" },
                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: "$productDetails" },

                    // User (customer) details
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

                    // Brand details
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

                    // warehouse lookup
                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "waerehouseId",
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
                ];


                // Multi-field search
                if (search) {
                    pipeline.push({
                        $match: {
                            $or: [
                                { orderId: { $regex: search, $options: "i" } },
                                { "productDetails.productName": { $regex: search, $options: "i" } },
                                { "userDetails.userName": { $regex: search, $options: "i" } }, // adjust if needed
                            ],
                        },
                    });
                }

                // Sort + paginate
                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: limit },
                ];

                // Count pipeline
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];

                const [orders, countResult] = await Promise.all([
                    Order.aggregate(dataPipeline),
                    Order.aggregate(countPipeline),
                ]);

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: orders,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Orders fetched successfully",
                });
            } catch (error: any) {
                reject(error.message);
            }
        });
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
                            from: "productstockvenders",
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
                            from: "warehouses",
                            localField: "waerehouseId",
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

                //     if (!assignedTo) {
                //         throw new Error("Assigned to sales agent is required for in-progress status");
                //     }

                //     updateFields.assignedToSalesAgent = assignedTo;
                //     updateFields.assignedDate = new Date();
                // }

                if (status === "delivered") {
                    updateFields.deliveryDate = new Date();
                }

                if (status === "cancelled") {
                    updateFields.cancelledDate = new Date();
                }

                if (status === "rejected") {
                    updateFields.rejectedDate = new Date();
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
    },

    updateOrderPrice: (orderId: any, newPrice: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                if (newPrice <= 0) {
                    throw new Error("Invalid price")
                }

                const orderRecord = await Order.findById(orderId)

                if (!orderRecord) {
                    throw new Error("Order not found")
                }

                orderRecord.price = newPrice
                orderRecord.totalPrice = newPrice * orderRecord.quantity

                await orderRecord.save()

                resolve(orderRecord)

            } catch (error: any) {

                reject(error.message);
            }
        }
        )
    },

    addDiscountinOrder: (orderId: any, discount: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                if (discount < 0 || discount > 100) {
                    throw new Error("Invalid discount value")
                }

                const orderRecord = await Order.findById(orderId)

                if (!orderRecord) {
                    throw new Error("Order not found")
                }

                const discountAmount = (orderRecord.totalPrice * discount) / 100;
                const newPrice = orderRecord.totalPrice - discountAmount;

                orderRecord.totalPrice = Number(newPrice.toFixed(2));
                orderRecord.isDiscounted = true;
                orderRecord.discount = discount;

                await orderRecord.save();

                resolve(orderRecord)

            } catch (error: any) {

                reject(error.message);
            }
        }
        )
    },

    deleteOrderById: (orderId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const orderRecord = await Order.findById(orderId)

                if (!orderRecord) {

                    throw new Error("Order not found")
                }

                orderRecord.isDelated = true
                orderRecord.deletedDate = new Date()

                await orderRecord.save()

                resolve(orderRecord)

            } catch (error: any) {

                reject(error.message);
            }
        })
    },


}