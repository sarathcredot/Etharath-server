
import { Product, ProductStockVender } from "../../models/product"
import { Order } from "../../models/order"
import { Claim } from "../../models/claim"
import { OrderStatus } from "../../utils/constants"
import { GetallArrgu } from "../../types/product"
import { User } from "../../models/user"
import moment from "moment"
import { TargetSalesAgent } from "../../models/targetSalesAgent"
import mongoose from "mongoose"


const getTotalPendingOrderClaimProductCount = async (salesAgentId: any) => {

    return new Promise(async (resolve, reject) => {

        try {

            const LIMITED_STOCK_LIMIT = 5;

            const salesAgentDetails: any = await User.findById(salesAgentId)

            const [totalAssignedOrders, totalPendingOrders, totalAssignedClaims, totalPendingClaims, stockCounts] = await Promise.all([

                // count total  order
                Order.countDocuments({ assignedToSalesAgent: salesAgentId }),
                Order.countDocuments({ assignedToSalesAgent: salesAgentId, status: OrderStatus.PENDING }),

                // count total claims
                Claim.countDocuments({ assignedToSalesAgent: salesAgentId }),
                Claim.countDocuments({ assignedToSalesAgent: salesAgentId, status: OrderStatus.PENDING }),

                ProductStockVender.aggregate([
                    {
                        $match: {
                            requestedBy: new mongoose.Types.ObjectId(salesAgentDetails.salesAgentOwner),
                            isSuspend: false,
                        },
                    },
                    {
                        $facet: {
                            stockOut: [
                                {
                                    $addFields: {
                                        matchedWarehouses: {
                                            $filter: {
                                                input: "$availableWarehouses",
                                                as: "wh",
                                                cond: {
                                                    $and: [
                                                        { $eq: ["$$wh.status", true] },
                                                        { $eq: ["$$wh.stock", 0] },
                                                    ],
                                                },
                                            },
                                        },
                                    },
                                },
                                {
                                    $match: {
                                        $expr: { $gt: [{ $size: "$matchedWarehouses" }, 0] },
                                    },
                                },
                                { $count: "count" },
                            ],

                            limitedStock: [
                                {
                                    $addFields: {
                                        matchedWarehouses: {
                                            $filter: {
                                                input: "$availableWarehouses",
                                                as: "wh",
                                                cond: {
                                                    $and: [
                                                        { $eq: ["$$wh.status", true] },
                                                        { $gt: ["$$wh.stock", 0] },
                                                        { $lte: ["$$wh.stock", LIMITED_STOCK_LIMIT] },
                                                    ],
                                                },
                                            },
                                        },
                                    },
                                },
                                {
                                    $match: {
                                        $expr: { $gt: [{ $size: "$matchedWarehouses" }, 0] },
                                    },
                                },
                                { $count: "count" },
                            ],
                        },
                    },
                    {
                        $project: {
                            stockOutCount: {
                                $ifNull: [{ $arrayElemAt: ["$stockOut.count", 0] }, 0],
                            },
                            limitedStockCount: {
                                $ifNull: [{ $arrayElemAt: ["$limitedStock.count", 0] }, 0],
                            },
                        },
                    },
                ]),

            ])


            resolve({

                totalAssignedOrders: totalAssignedOrders || 0,
                totalPendingOrders: totalPendingOrders || 0,
                totalAssignedClaims: totalAssignedClaims || 0,
                totalPendingClaims: totalPendingClaims || 0,
                stockOutProducts: stockCounts?.[0]?.stockOutCount || 0,
                limitedStockProducts: stockCounts?.[0]?.limitedStockCount || 0,

            })


        } catch (error: any) {

            reject(error.message)
        }

    })
}

const getAllClaimsByLocation = async (salesAgentId: any) => {


    return new Promise(async (resolve, reject) => {

        try {


            const salesAgentDetails: any = await User.findById(salesAgentId)

            const query: any = { vendorId: new mongoose.Types.ObjectId(salesAgentDetails.salesAgentOwner) }


            // const skip = (page - 1) * limit;

            // if (search) {
            //     query.claimId = { $regex: search, $options: "i" };
            // }


            const pipeline: any = [

                { $match: query },

                {
                    $lookup: {
                        from: "kycs",
                        localField: "userId",
                        foreignField: "createdBy",
                        as: "kycDetails",
                    },
                },

                {
                    $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true },
                },
                {
                    $match: {
                        // "kycDetails.shop_location": salesAgentDetails?.location || null,
                        assignedToSalesAgent: { $exists: false }
                    }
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

                // stock detaisl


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

                // product details


                {
                    $lookup: {
                        from: "products",
                        localField: "orderDetails.productId",
                        foreignField: "_id",
                        as: "productDetails"
                    }
                },

                {
                    $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true }
                },


                // vendor details

                {
                    $lookup: {
                        from: "users",
                        localField: "orderDetails.vendorId",
                        foreignField: "_id",
                        as: "vendorDetails"
                    }
                },

                {
                    $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true }
                },

                // user details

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

                {
                    $project: {
                        tempUserDetails: 0,
                        tempOrderDetails: 0
                    }
                }







            ]



            // Fetch paginated data
            const dataPipeline = [
                ...pipeline,
                { $sort: { createdAt: -1 } },
                // { $skip: skip },
                { $limit: 5 },
            ];

            // Count total matching docs
            const countPipeline = [
                ...pipeline,
                { $count: "total" },
            ];

            const [claims] = await Promise.all([

                Claim.aggregate(dataPipeline),
                // Claim.aggregate(countPipeline)

            ])

            // const total = countResult?.[0]?.total || 0;

            resolve({
                result: claims,
                // total,
                // currentPage: page,
                // totalPages: Math.ceil(total / limit),
                message: "Claims fetched successfully",
            });




        } catch (error: any) {

            reject(error.message)
        }

    });
}


const getAllOrdersByLocation = (salesAgentId: any,) => {

    return new Promise(async (resolve, reject) => {

        try {

            const salesAgentDetails: any = await User.findById(salesAgentId)

            const query: any = { vendorId: new mongoose.Types.ObjectId(salesAgentDetails.salesAgentOwner) }
            // const skip = (page - 1) * limit;

            const pipeline: any[] = [

                { $match: query },

                {
                    $lookup: {
                        from: "kycs",
                        localField: "userId",
                        foreignField: "createdBy",
                        as: "kycDetails",
                    },
                },

                {
                    $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true },
                },
                {
                    $match: {
                        // "kycDetails.shop_location": salesAgentDetails?.location || null,
                        assignedToSalesAgent: { $exists: false }
                    }
                },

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
                        from: "users",
                        localField: "vendorId",
                        foreignField: "_id",
                        as: "vendorDetails",
                    },
                },
                { $unwind: "$vendorDetails" },
                {
                    $lookup: {
                        from: "products",
                        localField: "stockDetails.productId",
                        foreignField: "_id",
                        as: "productDetails",
                    },
                },
                { $unwind: "$productDetails" },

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

                // loookup user details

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
                {
                    $project: {
                        tempUserDetails: 0,
                    }
                }



            ];


            // Fetch paginated data
            const dataPipeline = [
                ...pipeline,
                { $sort: { createdAt: -1 } },
                // { $skip: skip },
                { $limit: 5 },
            ];

            // Count total matching docs
            // const countPipeline = [
            //     ...pipeline,
            //     { $count: "total" },
            // ];

            const [orders] = await Promise.all([
                Order.aggregate(dataPipeline),
                // Order.aggregate(countPipeline),
            ]);

            // const total = countResult?.[0]?.total || 0;

            resolve({
                result: orders,
                message: "Orders fetched successfully",
            });


        } catch (error: any) {

            reject(error.message)
        }
    })


}

const getMonthReportForProgressBar = (salesAgentId: any) => {

    return new Promise(async (resolve, reject) => {
        try {

            let startDate
            let endDate

            // let month
            // let year

            // if (month && year) {
            //     const monthInt = parseInt(month);
            //     const yearInt = parseInt(year);
            //     startDate = new Date(yearInt, monthInt - 1, 1);
            //     endDate = new Date(yearInt, monthInt, 0); // la
            // } else {
            //     startDate = moment().startOf("month").toDate();
            //     endDate = moment().endOf("month").toDate();
            // }

            startDate = moment().startOf("month").toDate();
            endDate = moment().endOf("month").toDate();


            const result = await TargetSalesAgent.findOne(
                {
                    salesAgentId,
                    targets: {
                        $elemMatch: {
                            startDate: { $gte: startDate, $lte: endDate }
                        }
                    }
                },
                {
                    targets: { $elemMatch: { startDate: { $gte: startDate, $lte: endDate } } }
                }
            );

            if (!result || !result.targets || result.targets.length === 0) {
                return resolve({
                    message: "No target found for this month",
                    data: {
                        target: 0,
                        achievement: 0,
                        progress: 0,
                        startDate,
                        endDate
                    }
                });
            }


            const monthData = result.targets[0];
            const target = monthData.target || 0;
            const achievement = monthData.achievement || 0;

            const progress = target > 0 ? Number(((achievement / target) * 100).toFixed(2)) : 0;

            let performance = "poor";

            if (progress >= 90) {
                performance = "excellent";
            } else if (progress >= 70) {
                performance = "good";
            } else if (progress >= 40) {
                performance = "average";
            } else {
                performance = "poor";
            }


            // Order performance

            const orderCounts = await Order.aggregate([
                {
                    $match: {
                        orderDate: { $gte: startDate, $lte: endDate },
                        assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId)

                    }
                },
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]);

            const orderResult = {
                pending: 0,
                completed: 0,
            };

            orderCounts.forEach((c) => {
                if (c._id === "pending") orderResult.pending = c.count;
                if (c._id === "completed") orderResult.completed = c.count;
            });


            // claim performance

            const claimCounts = await Claim.aggregate([
                {
                    $match: {
                        orderDate: { $gte: startDate, $lte: endDate }
                    }
                },
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]);

            const claimResult = {
                pending: 0,
                completed: 0,
            };

            claimCounts.forEach((c) => {
                if (c._id === "pending") claimResult.pending = c.count;
                if (c._id === "completed") claimResult.completed = c.count;
            });

            const monthName = moment(startDate).format("MMMM");


            return resolve({
                message: "Current month report",
                data: {
                    target: target,
                    achievement: achievement,
                    progress: progress,
                    status: monthData.status,
                    performance,
                    orderResult,
                    claimResult,
                    month: monthName,
                    startDate,
                    endDate
                }
            });

        } catch (error: any) {

            reject(error.message)
        }
    })
}


export const dashBoardService = {


    // getTotalPendingOrderClaimProductCount: async (salesAgentId: any) => {

    //     return new Promise(async (resolve, reject) => {

    //         try {


    //             const [totalAssignedOrders, totalPendingOrders, totalAssignedClaims, totalPendingClaims] = await Promise.all([

    //                 // count total  order
    //                 Order.countDocuments({ assignedToSalesAgent: salesAgentId }),
    //                 Order.countDocuments({ assignedToSalesAgent: salesAgentId, status: OrderStatus.PENDING }),

    //                 // count total claims
    //                 Claim.countDocuments({ assignedToSalesAgent: salesAgentId }),
    //                 Claim.countDocuments({ assignedToSalesAgent: salesAgentId, status: OrderStatus.PENDING })

    //             ])


    //             resolve({

    //                 totalAssignedOrders: totalAssignedOrders || 0,
    //                 totalPendingOrders: totalPendingOrders || 0,
    //                 totalAssignedClaims: totalAssignedClaims || 0,
    //                 totalPendingClaims: totalPendingClaims || 0

    //             })


    //         } catch (error: any) {

    //             reject(error.message)
    //         }

    //     })
    // },

    // getAllOrdersByLocation: (salesAgentId: any,) => {

    //     return new Promise(async (resolve, reject) => {

    //         try {

    //             const query: any = {}

    //             const salesAgentDetails = await User.findById(salesAgentId)


    //             // const skip = (page - 1) * limit;

    //             const pipeline: any[] = [

    //                 { $match: query },

    //                 {
    //                     $lookup: {
    //                         from: "kycs",
    //                         localField: "userId",
    //                         foreignField: "createdBy",
    //                         as: "kycDetails",
    //                     },
    //                 },

    //                 {
    //                     $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true },
    //                 },
    //                 {
    //                     $match: {
    //                         "kycDetails.shop_location": salesAgentDetails?.location || null,
    //                         assignedToSalesAgent: { $exists: false }
    //                     }
    //                 },

    //                 {
    //                     $lookup: {
    //                         from: "productstocksvenders",
    //                         localField: "stockIdByVendor",
    //                         foreignField: "_id",
    //                         as: "stockDetails",
    //                     },
    //                 },
    //                 { $unwind: "$stockDetails" },
    //                 {
    //                     $lookup: {
    //                         from: "users",
    //                         localField: "vendorId",
    //                         foreignField: "_id",
    //                         as: "vendorDetails",
    //                     },
    //                 },
    //                 { $unwind: "$vendorDetails" },
    //                 {
    //                     $lookup: {
    //                         from: "products",
    //                         localField: "stockDetails.productId",
    //                         foreignField: "_id",
    //                         as: "productDetails",
    //                     },
    //                 },
    //                 { $unwind: "$productDetails" },

    //                 // warehouse lookup

    //                 {
    //                     $lookup: {
    //                         from: "warehouses",
    //                         localField: "warehouseId",
    //                         foreignField: "_id",
    //                         as: "warehouseDetails",
    //                     },
    //                 },
    //                 {
    //                     $unwind: {
    //                         path: "$warehouseDetails",
    //                         preserveNullAndEmptyArrays: true,
    //                     },
    //                 },

    //                 // loookup user details

    //                 {
    //                     $lookup: {
    //                         from: "users",
    //                         localField: "userId",
    //                         foreignField: "_id",
    //                         as: "userDetails",
    //                     }
    //                 },
    //                 {
    //                     $lookup: {
    //                         from: "temporaryusers",
    //                         localField: "userId",
    //                         foreignField: "_id",
    //                         as: "tempUserDetails",
    //                     }
    //                 },

    //                 {
    //                     $addFields: {
    //                         userDetails: {
    //                             $cond: {
    //                                 if: { $gt: [{ $size: "$userDetails" }, 0] },
    //                                 then: { $arrayElemAt: ["$userDetails", 0] },
    //                                 else: { $arrayElemAt: ["$tempUserDetails", 0] }
    //                             }
    //                         }
    //                     }
    //                 },
    //                 {
    //                     $project: {
    //                         tempUserDetails: 0,
    //                     }
    //                 }



    //             ];


    //             // Fetch paginated data
    //             const dataPipeline = [
    //                 ...pipeline,
    //                 { $sort: { createdAt: -1 } },
    //                 // { $skip: skip },
    //                 { $limit: 5 },
    //             ];

    //             // Count total matching docs
    //             // const countPipeline = [
    //             //     ...pipeline,
    //             //     { $count: "total" },
    //             // ];

    //             const [orders] = await Promise.all([
    //                 Order.aggregate(dataPipeline),
    //                 // Order.aggregate(countPipeline),
    //             ]);

    //             // const total = countResult?.[0]?.total || 0;

    //             resolve({
    //                 result: orders,
    //                 message: "Orders fetched successfully",
    //             });


    //         } catch (error: any) {

    //             reject(error.message)
    //         }
    //     })


    // },

    // getMonthReportForProgressBar: (salesAgentId: any) => {

    //     return new Promise(async (resolve, reject) => {
    //         try {

    //             let startDate
    //             let endDate

    //             // let month
    //             // let year

    //             // if (month && year) {
    //             //     const monthInt = parseInt(month);
    //             //     const yearInt = parseInt(year);
    //             //     startDate = new Date(yearInt, monthInt - 1, 1);
    //             //     endDate = new Date(yearInt, monthInt, 0); // la
    //             // } else {
    //             //     startDate = moment().startOf("month").toDate();
    //             //     endDate = moment().endOf("month").toDate();
    //             // }

    //             startDate = moment().startOf("month").toDate();
    //             endDate = moment().endOf("month").toDate();


    //             const result = await TargetSalesAgent.findOne(
    //                 {
    //                     salesAgentId,
    //                     targets: {
    //                         $elemMatch: {
    //                             startDate: { $gte: startDate, $lte: endDate }
    //                         }
    //                     }
    //                 },
    //                 {
    //                     targets: { $elemMatch: { startDate: { $gte: startDate, $lte: endDate } } }
    //                 }
    //             );

    //             if (!result || !result.targets || result.targets.length === 0) {
    //                 return resolve({
    //                     message: "No target found for this month",
    //                     data: {
    //                         target: 0,
    //                         achievement: 0,
    //                         progress: 0,
    //                         startDate,
    //                         endDate
    //                     }
    //                 });
    //             }


    //             const monthData = result.targets[0];
    //             const target = monthData.target || 0;
    //             const achievement = monthData.achievement || 0;

    //             const progress = target > 0 ? Number(((achievement / target) * 100).toFixed(2)) : 0;

    //             let performance = "poor";

    //             if (progress >= 90) {
    //                 performance = "excellent";
    //             } else if (progress >= 70) {
    //                 performance = "good";
    //             } else if (progress >= 40) {
    //                 performance = "average";
    //             } else {
    //                 performance = "poor";
    //             }


    //             // Order performance

    //             const orderCounts = await Order.aggregate([
    //                 {
    //                     $match: {
    //                         orderDate: { $gte: startDate, $lte: endDate }
    //                     }
    //                 },
    //                 {
    //                     $group: {
    //                         _id: "$status",
    //                         count: { $sum: 1 }
    //                     }
    //                 }
    //             ]);

    //             const orderResult = {
    //                 pending: 0,
    //                 completed: 0,
    //             };

    //             orderCounts.forEach((c) => {
    //                 if (c._id === "pending") orderResult.pending = c.count;
    //                 if (c._id === "completed") orderResult.completed = c.count;
    //             });


    //             // claim performance

    //             const claimCounts = await Claim.aggregate([
    //                 {
    //                     $match: {
    //                         orderDate: { $gte: startDate, $lte: endDate }
    //                     }
    //                 },
    //                 {
    //                     $group: {
    //                         _id: "$status",
    //                         count: { $sum: 1 }
    //                     }
    //                 }
    //             ]);

    //             const claimResult = {
    //                 pending: 0,
    //                 completed: 0,
    //             };

    //             claimCounts.forEach((c) => {
    //                 if (c._id === "pending") claimResult.pending = c.count;
    //                 if (c._id === "completed") claimResult.completed = c.count;
    //             });

    //             const monthName = moment(startDate).format("MMMM");


    //             return resolve({
    //                 message: "Current month report",
    //                 data: {
    //                     target: target,
    //                     achievement: achievement,
    //                     progress: progress,
    //                     status: monthData.status,
    //                     performance,
    //                     orderResult,
    //                     claimResult,
    //                     month: monthName,
    //                     startDate,
    //                     endDate
    //                 }
    //             });

    //         } catch (error: any) {

    //             reject(error.message)
    //         }
    //     })
    // },


    getDashboardData: (salesAgentId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const TotalPendingOrderClaimProductCount = await getTotalPendingOrderClaimProductCount(salesAgentId)
                const AllClaimsByLocation = await getAllClaimsByLocation(salesAgentId)
                const AllOrdersByLocation = await getAllOrdersByLocation(salesAgentId)
                const MonthReportForProgressBar = await getMonthReportForProgressBar(salesAgentId)

                resolve({

                    count: TotalPendingOrderClaimProductCount,
                    orders: AllOrdersByLocation,
                    claim: AllClaimsByLocation,
                    ProgressBar: MonthReportForProgressBar,
                    contact:{
                        phoneNumber: "",
                        email: "info@etarath.ai",
                        webUrl:"https://www.etarath.ai/"
                    }

                })

            } catch (error: any) {

                reject(error.message)
            }
        })
    }


}