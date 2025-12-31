

import mongoose from "mongoose";
import { Order } from "../../models/order"
import { User } from "../../models/user"
import { USER_ROLES } from "../../utils/constants"
import moment from "moment";





export const dashboardService = {


    getAllCountData: (userData: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }



                const now = new Date();

                const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const endOfThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

                const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);





                const [totalCustomers,
                    thisMonthCustomers,
                    lastMonthCustomers,

                    totalRevenueResult,
                    thisMonthRevenueResult,
                    lastMonthRevenueResult,

                    totalOrderCountResult,
                    thisMonthOrderCountResult,
                    lastMonthOrderCountResult

                ] = await Promise.all([

                    // customer related data

                    // find total customers count
                    Order.distinct("userId", { vendorId: vendorId }).then(users => users.length),

                    // find this month new customers count
                    Order.distinct("userId", {
                        vendorId: vendorId,
                        createdAt: { $gte: startOfThisMonth, $lte: endOfThisMonth },
                    }).then(users => users.length),

                    // find last month customers count
                    Order.distinct("userId", {
                        vendorId: vendorId,
                        createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
                    }).then(users => users.length),



                    // sales related data

                    // total sales revenue data
                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                status: "delivered"

                            }
                        },
                        {
                            $group: {

                                _id: null,
                                totalRevenue: { $sum: "$totalPrice" }
                            }
                        }
                    ]),

                    // this month sales revenue data

                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                status: "delivered",
                                createdAt: { $gte: startOfThisMonth, $lte: endOfThisMonth }


                            }
                        },
                        {
                            $group: {

                                _id: null,
                                thisMonthRevenue: { $sum: "$totalPrice" }
                            }
                        }
                    ]),

                    // last month sales revenue data

                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                status: "delivered",
                                createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }


                            }
                        },
                        {
                            $group: {

                                _id: null,
                                lastMonthRevenue: { $sum: "$totalPrice" }
                            }
                        }
                    ]),



                    // order related data

                    // total order count

                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(vendorId),
                            }
                        },
                        {
                            $group: {

                                _id: null,
                                totalOrderCount: { $sum: 1 }
                            }
                        }
                    ]),

                    // this month total order data
                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                createdAt: { $gte: startOfThisMonth, $lte: endOfThisMonth }

                            }
                        },
                        {
                            $group: {

                                _id: null,
                                thisMonthOrderCount: { $sum: 1 }
                            }
                        }
                    ]),

                    // last month order data

                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }


                            }
                        },
                        {
                            $group: {

                                _id: null,
                                lastMOnthOrderCount: { $sum: 1 }
                            }
                        }
                    ]),

                ])

                // Calculate percentage change user data this month

                const usersPercentageChange =
                    lastMonthCustomers === 0
                        ? 100
                        : ((thisMonthCustomers - lastMonthCustomers) / lastMonthCustomers) * 100;


                // Calculate percentage change sales revenue data this month

                const totalRevenue = totalRevenueResult[0]?.totalRevenue || 0;
                const thisMonthRevenue = thisMonthRevenueResult[0]?.totalRevenue || 0;
                const lastMonthRevenue = lastMonthRevenueResult[0]?.totalRevenue || 0;

                const revenueIncrementPercentage =
                    lastMonthRevenue === 0
                        ? 100
                        : ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100;



                //   Calculate percentage change  order data this month       

                const totalOrderCount = totalOrderCountResult[0]?.totalOrderCount || 0
                const thisMonthOrderCount = thisMonthOrderCountResult[0]?.thisMonthOrderCount || 0
                const lastMonthOrderCount = thisMonthOrderCountResult[0]?.lastMOnthOrderCount || 0


                const orderIncrementPercentage =
                    lastMonthOrderCount === 0
                        ? 100
                        : ((thisMonthOrderCount - lastMonthOrderCount) / lastMonthOrderCount) * 100;




                // final all result

                resolve({

                    customerData: {
                        totalCustomers,
                        percentageChange: Number(usersPercentageChange.toFixed(2)),
                    },

                    salesData: {
                        totalRevenue,
                        percentageChange: Number(revenueIncrementPercentage.toFixed(2)),

                    },

                    orderData: {

                        totalOrderCount,
                        percentageChange: Number(orderIncrementPercentage.toFixed(2)),


                    }
                })


            } catch (error: any) {


                reject(error.message)

            }

        })

    },

    getOrderDataForGraphical: (userData: any, filter: string) => {

        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();
                let groupId: any;
                let startDate: Date;

                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }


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
                        startDate = new Date(2025, 0, 1);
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

                            console.log('item = ', item, { index })
                        });
                        break;

                    case "month":
                        formattedResult = Array(12).fill(0);
                        result.forEach(item => {
                            formattedResult[item._id.month - 1] = item.count;
                        });
                        break;

                    case "year":
                        formattedResult = Array(now.getFullYear() - 2025).fill(0);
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

    getTopSellingStockByVendor: (userData: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }


                const [topSelleingProduct] = await Promise.all([

                    Order.aggregate([

                        {
                            $match: {

                                vendorId: new mongoose.Types.ObjectId(vendorId),
                                // status: "delivered"

                            }
                        },
                        {
                            $group: {

                                _id: "$stockIdByVendor",
                                totalSold: { $sum: "$quantity" },
                                totalRevenue: { $sum: "$totalPrice" }
                            }
                        },

                        {
                            $lookup: {

                                from: "productstocksvenders",
                                foreignField: "_id",
                                localField: "_id",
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
                                totalSold: 1,
                                totalRevenue: 1,
                                "stockDetails": 1,
                                "productDetails": 1


                            }
                        },
                        { $sort: { totalSold: -1 } }
                    ])
                ])

                resolve(topSelleingProduct)

            } catch (error: any) {


                reject(error.message)
            }
        })
    },



    getSalesExecutiveData : (userData: any) => {
        return new Promise(async (resolve, reject) => {
            try {
                let vendorId: any;

                // ---------------- VENDOR IDENTIFICATION ----------------
                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {
                    vendorId = userData?.vendorId;
                } else {
                    vendorId = userData?._id;
                }

                // ---------------- CURRENT MONTH RANGE ----------------
                const startOfMonth = moment().startOf("month").toDate();
                const endOfMonth = moment().endOf("month").toDate();

                // ---------------- AGGREGATION ----------------
                const result = await User.aggregate([
                    {
                        $match: {
                            role: USER_ROLES.SALES_EXECUTIVE,
                            salesAgentOwner: new mongoose.Types.ObjectId(vendorId)
                        }
                    },

                    /* ---------------- COMPLETED ORDERS (THIS MONTH) ---------------- */
                    {
                        $lookup: {
                            from: "orders",
                            let: { salesAgentId: "$_id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$assignedToSalesAgent", "$$salesAgentId"] },
                                                { $eq: ["$status", "delivered"] },
                                                { $gte: ["$createdAt", startOfMonth] },
                                                { $lte: ["$createdAt", endOfMonth] }
                                            ]
                                        }
                                    }
                                }
                            ],
                            as: "completedOrders"
                        }
                    },

                    /* ---------------- TARGET LOOKUP (THIS MONTH) ---------------- */
                    {
                        $lookup: {
                            from: "targetsalesagents",
                            let: { salesAgentId: "$_id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            $eq: ["$salesAgentId", "$$salesAgentId"]
                                        }
                                    }
                                },
                                { $unwind: "$targets" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $lte: ["$targets.startDate", endOfMonth] },
                                                { $gte: ["$targets.endDate", startOfMonth] }
                                            ]
                                        }
                                    }
                                }
                            ],
                            as: "monthlyTargets"
                        }
                    },

                    /* ---------------- CALCULATIONS ---------------- */
                    {
                        $addFields: {
                            totalCompletedOrders: {
                                $size: "$completedOrders"
                            },
                            totalTarget: {
                                $sum: "$monthlyTargets.targets.target"
                            }
                        }
                    },

                    {
                        $addFields: {
                            completionRate: {
                                $cond: [
                                    { $eq: ["$totalTarget", 0] },
                                    0,
                                    {
                                        $round: [
                                            {
                                                $multiply: [
                                                    { $divide: ["$totalCompletedOrders", "$totalTarget"] },
                                                    100
                                                ]
                                            },
                                            2
                                        ]
                                    }
                                ]
                            }
                        }
                    },

                    /* ---------------- FINAL RESPONSE ---------------- */
                    {
                        $project: {
                            _id: 1,
                            userName: 1,
                            email: 1,
                            isSuspend: 1,
                            totalTarget: 1,
                            totalCompletedOrders: 1,
                            completionRate: 1
                        }
                    }
                ]);

                resolve(result);
          
            } catch (error: any) {
             
                reject(error.message);
            }
        });
    },











    getSalesExecutiveDataOld: (userData: any) => {

        console.log('getSalesExecutiveData - service called');

        return new Promise(async (resolve, reject) => {

            try {

                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }


                let startOfMonth: any
                let endOfMonth: any



                // Default to current month
                startOfMonth = moment().startOf("month").toDate();
                endOfMonth = moment().endOf("month").toDate();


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
                                        input: "$assignedOrders",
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

    },







}