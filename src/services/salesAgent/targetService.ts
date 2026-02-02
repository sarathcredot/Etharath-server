
import mongoose, { AnyBulkWriteOperation } from "mongoose";
import { Claim } from "../../models/claim";
import { Order } from "../../models/order";
import { TargetSalesAgent } from "../../models/targetSalesAgent"
import { User } from "../../models/user";
import moment from "moment";
import { GetallArrgu } from "../../types/product";




export const targetService = {

    getMonthReportForProgressBar: (salesAgentId: any, month: any, year: any) => {

        return new Promise(async (resolve, reject) => {
            try {

                let startDate
                let endDate

                if (month && year) {
                    const monthInt = parseInt(month);
                    const yearInt = parseInt(year);
                    startDate = new Date(yearInt, monthInt - 1, 1);
                    endDate = new Date(yearInt, monthInt, 0); // la
                } else {
                    startDate = moment().startOf("month").toDate();
                    endDate = moment().endOf("month").toDate();
                }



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
                            assignedDate: { $gte: startDate, $lte: endDate },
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
                            assignedDate: { $gte: startDate, $lte: endDate },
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

                console.log("data", claimCounts)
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
    },

    getmonthlyTargetSummary: async (salesAgentId: any, month: number, year: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                let targetSummery = {}
                let startOfMonth: any
                let endOfMonth: any


                if (month && year) {
                    // Get the start and end of the month
                    startOfMonth = new Date(year, month - 1, 1);
                    endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
                } else {

                    // Default to current month
                    startOfMonth = moment().startOf("month").toDate();
                    endOfMonth = moment().endOf("month").toDate();
                }


                // Find the agent’s record
                const record = await TargetSalesAgent.findOne({ salesAgentId });

                if (!record) {
                    throw new Error("No target record found for this sales agent.");
                }

                //Filter targets for that month
                const monthlyTargets = record.targets.filter((target: any) => {
                    return (
                        target.startDate <= endOfMonth &&
                        target.endDate >= startOfMonth
                    );
                });

                if (monthlyTargets.length === 0) {

                    targetSummery = {

                        message: "No targets found for this month.",
                        totalTarget: 0,
                        totalAchievement: 0,
                        status: "",


                    }


                } else {

                    //Calculate summary

                    const totalTarget = monthlyTargets.reduce((sum: number, t: any) => sum + (t.target || 0), 0);
                    const totalAchievement = monthlyTargets.reduce(
                        (sum: number, t: any) => sum + (t.achievement || 0),
                        0
                    );

                    // Calculate performance percentage
                    const progress = totalTarget > 0 ? (totalAchievement / totalTarget) * 100 : 0;

                    // Determine status based on performance
                    let status = "";
                    if (progress < 50) {
                        status = "Bad";
                    } else if (progress >= 50 && progress < 80) {
                        status = "Good";
                    } else if (progress >= 80) {
                        status = "Excellent";
                    }



                    targetSummery = {
                        message: "Monthly target summary fetched successfully.",
                        totalTarget,
                        totalAchievement,
                        status
                    }
                }

                // Order performance

                const orderCounts = await Order.aggregate([
                    {
                        $match: {
                            assignedDate: { $gte: startOfMonth, $lte: endOfMonth },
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
                    total: 0
                };

                const totalOrders = await Order.find({
                    assignedDate: { $gte: startOfMonth, $lte: endOfMonth },
                    assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId)
                })

                orderResult.total = totalOrders?.length || 0

                orderCounts.forEach((c) => {
                    if (c._id === "pending") orderResult.pending = c.count;
                    if (c._id === "delivered") orderResult.completed = c.count;
                });


                // claim performance

                const claimCounts = await Claim.aggregate([
                    {
                        $match: {
                            assignedDate: { $gte: startOfMonth, $lte: endOfMonth },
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

                const claimResult = {
                    pending: 0,
                    completed: 0,
                    total: 0
                };

                claimCounts.forEach((c) => {
                    if (c._id === "pending") claimResult.pending = c.count;
                    if (c._id === "completed") claimResult.completed = c.count;
                });

                const totalClaim = await Claim.find({
                    assignedDate: { $gte: startOfMonth, $lte: endOfMonth },
                    assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId)
                })

                claimResult.total = totalClaim?.length || 0

                const monthName = moment(startOfMonth).format("MMMM");

                resolve({

                    targetSummery,
                    orderResult,
                    claimResult,
                    month: monthName,
                    startOfMonth,
                    endOfMonth
                })





            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    getallOrdersThisDate: (salesAgentId: any, month: any, year: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {

            try {

                let startOfMonth: any
                let endOfMonth: any


                if (month && year) {
                    // Get the start and end of the month
                    startOfMonth = new Date(year, month - 1, 1);
                    endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
                } else {

                    // Default to current month
                    startOfMonth = moment().startOf("month").toDate();
                    endOfMonth = moment().endOf("month").toDate();
                }

                const query: any = {
                    assignedDate: { $gte: startOfMonth, $lte: endOfMonth },
                    assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId)
                }

                console.log("query", query)

                const skip = (data.page - 1) * data.limit;


                if (data.status && data.status !== "all") {

                    query.status = data.status
                }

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
                            from: "kycs",
                            localField: "vendorId",
                            foreignField: "createdBy",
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
                    { $skip: skip },
                    { $limit: data.limit },
                ];

                // Count total matching docs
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
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Orders fetched successfully",
                });

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    getallClThisDate: (salesAgentId: any, month: any, year: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {
                let startOfMonth: any
                let endOfMonth: any


                if (month && year) {
                    // Get the start and end of the month
                    startOfMonth = new Date(year, month - 1, 1);
                    endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
                } else {

                    // Default to current month
                    startOfMonth = moment().startOf("month").toDate();
                    endOfMonth = moment().endOf("month").toDate();
                }

                const query: any = {
                    assignedDate: { $gte: startOfMonth, $lte: endOfMonth },
                    assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId)
                }

                const skip = (data.page - 1) * data.limit;


                if (data.status && data.status !== "all") {

                    query.status = data.status
                }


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
                    { $skip: skip },
                    { $limit: data.limit },
                ];

                // Count total matching docs
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];

                const [claims, countResult] = await Promise.all([

                    Claim.aggregate(dataPipeline as any),
                    Claim.aggregate(countPipeline)

                ])

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: claims,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Claims fetched successfully",
                });

            } catch (error: any) {

                reject(error.message)
            }
        })

    },


    getOrderAndClaimHistory: (salesAgentId: any, month: any, year: any, type: string, data: GetallArrgu,) => {


        return new Promise(async (resolve, reject) => {

            try {

                if (type === "order") {

                    const orders = await targetService.getallOrdersThisDate(salesAgentId, month, year, data)

                    resolve(orders)

                } else if (type === "claim") {

                    const claims = await targetService.getallClThisDate(salesAgentId, month, year, data)

                    resolve(claims)

                }


            } catch (error: any) {

                reject(error)
            }
        })


    }


}