

import mongoose from "mongoose";
import { Order } from "../../models/order"
import { User } from "../../models/user"
import { USER_ROLES } from "../../utils/constants"





export const dashboardService = {


    getOrderDataForGraphical: (vendorId: any, filter: string) => {

        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();
                let groupId: any;
                let startDate: Date;

                switch (filter) {
                    case "day":
                        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
                        // Last 7 days
                        groupId = { dayOfWeek: { $dayOfWeek: "$createdAt" } };
                        break;

                    case "month":
                        startDate = new Date(now.getFullYear(), 0, 1);
                        groupId = { month: { $month: "$createdAt" } };
                        break;

                    case "year":
                        startDate = new Date(now.getFullYear() - 4, 0, 1);
                        groupId = { year: { $year: "$createdAt" } };
                        break;

                    default:
                        startDate = new Date(now.getFullYear(), 0, 1);
                        groupId = { month: { $month: "$createdAt" } };
                }

                let result = await Order.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: startDate },
                            vendorId: vendorId   // include vendor filter
                        }
                    },
                    {
                        $group: {
                            _id: groupId,
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { "_id": 1 } }
                ]);

                if (result.length === 0) {
                    resolve(result);
                    return;
                }

                let formattedResult: number[] = [];

                switch (filter) {
                    case "day":
                        // Create array for 7 weekdays
                        formattedResult = Array(7).fill(0);
                        result.forEach(item => {
                            // MongoDB $dayOfWeek -> 1=Sunday, 7=Saturday
                            let index = (item._id.dayOfWeek + 5) % 7;
                            // Re-map so 0=Monday, 6=Sunday
                            formattedResult[index] = item.count;
                        });
                        break;

                    case "month":
                        formattedResult = Array(12).fill(0);
                        result.forEach(item => {
                            formattedResult[item._id.month - 1] = item.count;
                        });
                        break;

                    case "year":
                        formattedResult = Array(5).fill(0);
                        result.forEach(item => {
                            formattedResult[item._id.year - startDate.getFullYear()] = item.count;
                        });
                        break;
                }

                resolve(formattedResult);
            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    getTopSellingStockByVendor: (vendorId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const [topSelleingProduct] = await Promise.all([

                    Order.aggregate([

                        {
                            $match: {

                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                status: "delivered"

                            }
                        },
                        {
                            $group: {

                                _id: "$stockIdByVendor",
                                totalSlod: { $sum: "$quantity" },
                                totalRevenue: { $sum: "$totalPrice" }
                            }
                        },

                        {
                            $lookup: {

                                from: "productStocksVendors",
                                foreignField: "_id",
                                localField: "stockIdByVendor",
                                as: "stockDetails"
                            }
                        },

                        {
                            $unwind: "$stockDetails"
                        },

                        {
                            $lookup: {

                                from: "products",
                                foreignField: "_id",
                                localField: "stockDetails.productId",
                                as: "productDetails"
                            }
                        },

                        {
                            $unwind: "$productDetails"
                        },

                        {
                            $project: {

                                _id: 1,
                                totalSlod: 1,
                                totalRevenue: 1,
                                "stockDetails": 1,
                                "productDetails": 1


                            }
                        },
                        { $sort: { totalSlod: -1 } }
                    ])
                ])

                resolve(topSelleingProduct)

            } catch (error: any) {


                reject(error.message)
            }
        })
    },

    getSalesExecutiveData: (vendorId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await User.aggregate([

                    {
                        $match: {
                            role: USER_ROLES.SALES_EXECUTIVE,
                            salesAgentOwner: new mongoose.Types.ObjectId(vendorId)
                        }
                    },
                    {
                        $lookup: {
                            from: "orders",
                            foreignField: "assignedToSalesAgent",
                            localField: "_id",
                            as: "assignedOrders"
                        }
                    },
                    {
                        $addFields: {
                            totalAssignedOrders: { $size: "$assignedOrders" },
                            totalCompletedOrders: {
                                $size: {
                                    $filter: {
                                        $input: "$assignedOrders",
                                        as: "order",
                                        cond: { $eq: ["$$order.status", "delivered"] }
                                    }
                                }
                            }
                        }
                    },
                    {
                        $addFields: {
                            completionRate: {
                                $cond: [
                                    { $eq: ["$totalAssignedOrders", 0] }, // avoid division by zero
                                    0,
                                    {
                                        $round: [
                                            {
                                                $multiply: [
                                                    { $divide: ["$totalCompletedOrders", "$totalAssignedOrders"] },
                                                    100
                                                ]
                                            },
                                            2 // round to 2 decimals
                                        ]
                                    }
                                ]
                            }
                        }
                    },
                    {
                        $project: {
                            _id: 1,
                            userName: 1,
                            email: 1,
                            isSuspend: 1,
                            totalAssignedOrders: 1,
                            totalCompletedOrders: 1,
                            completionRate: 1
                        }
                    }
                ])


                resolve(result)


            } catch (error: any) {

                reject(error.message)
            }
        })

    }


}