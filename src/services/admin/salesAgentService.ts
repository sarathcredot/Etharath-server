
import { User } from "../../models/user"
import { Order } from "../../models/order"
import { Claim } from "../../models/claim"
import { USER_ROLES } from "../../utils/constants"
import { UserReqType } from "../../types/userTypes"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose"
import { TargetSalesAgent } from "../../models/targetSalesAgent"



export const adminSalesAgentService = {


    createSalesAgent: async (vendorId: any, data: UserReqType) => {


        return new Promise(async (resolve, reject) => {


            try {


                if (data.role !== USER_ROLES.SALES_EXECUTIVE) {
                    throw new Error("Invalid role selected ");
                }

                const existUser: any = await User.findOne({
                    $or: [
                        { email: data.email },
                        { phoneNumber: data.phoneNumber }
                    ]
                });

                if (existUser) {
                    throw new Error("User already exists with this email or phone number");
                }

                const final = new User({

                    ...data,
                    salesAgentOwner: vendorId
                })

                const result = await final.save()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })


    },

    getAllSalesAgents: async () => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await User.aggregate([

                    {
                        $match: {
                            role: USER_ROLES.SALES_EXECUTIVE
                        }
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "salesAgentOwner",
                            foreignField: "_id",
                            as: "vendorDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$vendorDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    }
                ])

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    isSuspendSalesAgent: (salesAgentId: any, isSuspend: boolean) => {
        return new Promise(async (resolve, reject) => {
            try {
                const salesAgent = await User.findByIdAndUpdate(salesAgentId, {
                    $set: {
                        isSuspend: isSuspend
                    }
                },
                    {
                        new: true
                    }
                )

                if (!salesAgent) {
                    throw new Error("Sales Agent not found");
                }

                resolve({
                    salesAgent,
                    message: isSuspend ? "Sales Agent suspended successfully" : "Sales Agent activated successfully"
                });

            } catch (error: any) {

                reject(error.message);

            }
        })
    },


    getAssignedOrders: (salesAgentId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId) }

                if (data.status) {

                    query.status = JSON.parse(data.status)
                }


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
                    // Order.aggregate([
                    //     {
                    //         $match: {
                    //             vendorId: new mongoose.Types.ObjectId(userId),
                    //         }
                    //     },
                    //     {
                    //         $facet: {
                    //             delivered: [
                    //                 { $match: { status: "delivered" } },
                    //                 { $count: "total" },
                    //             ],
                    //             pending: [
                    //                 { $match: { status: "pending" } },
                    //                 { $count: "total" },
                    //             ],
                    //             in_progress: [
                    //                 { $match: { status: "in-progress" } },
                    //                 { $count: "total" },
                    //             ],
                    //             cancelled: [
                    //                 { $match: { status: "cancelled" } },
                    //                 { $count: "total" },
                    //             ],
                    //         },
                    //     },
                    // ])
                ])

                // console.log(overview)

                resolve({
                    result: orders,
                    total,
                    // count: overview[0],
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Order fetched successfully",
                });

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    getAssignedClaims: (salesAgentId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId) }

                if (data.status) {

                    query.status = JSON.parse(data.status)
                }


                const skip = (data.page - 1) * data.limit;

                if (data.search) {

                    query.$or = [
                        { claimId: { $regex: data.search, $options: 'i' } },

                    ];
                }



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

                reject(error.message)
            }
        })


    },





    getSalesAgentTargetOld: (salesAgentId: any, month: any, year: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                const result: any = await TargetSalesAgent.findOne({ salesAgentId: salesAgentId });

                if (!result) {
                    return resolve({
                        msg: "No target found",
                        data: [],
                    });
                }

                let allTargets = result.targets;

                const monthInt = month ? Number(month) : null;
                const yearInt = year ? Number(year) : null;

                if (monthInt && yearInt) {
                    // CASE 1 → filter by month + year
                    const startDate = new Date(yearInt, monthInt - 1, 1);
                    const endDate = new Date(yearInt, monthInt, 0);

                    allTargets = allTargets.filter((t: any) => {
                        return t.startDate >= startDate && t.startDate <= endDate;
                    });
                } else if (yearInt && !monthInt) {
                    // CASE 2 → only year given
                    const startDate = new Date(yearInt, 0, 1); // Jan 1
                    const endDate = new Date(yearInt, 11, 31, 23, 59); // Dec 31

                    allTargets = allTargets.filter((t: any) => {
                        return t.startDate >= startDate && t.startDate <= endDate;
                    });
                } else if (monthInt && !yearInt) {
                    // CASE 3 → only month given
                    // Get all entries for this month regardless of year
                    allTargets = allTargets.filter((t: any) => {
                        return t.startDate.getMonth() + 1 === monthInt;
                    });
                }

                const finalData: any[] = [];

                for (const t of allTargets) {
                    const startDate = t.startDate;
                    const endDate = t.endDate;

                    const target = t.target;
                    const achievement = t.achievement;

                    // progress percentage
                    const progress =
                        target > 0 ? Number(((achievement / target) * 100).toFixed(2)) : 0;

                    // performance
                    let performance = "poor";
                    if (progress >= 90) performance = "excellent";
                    else if (progress >= 70) performance = "good";
                    else if (progress >= 40) performance = "average";

                    // ⭐ Order performance for this month
                    const orderCounts = await Order.aggregate([
                        {
                            $match: {
                                createdAt: { $gte: startDate, $lte: endDate },
                                assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId),
                            },
                        },
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 },
                            },
                        },
                    ]);

                    const orderResult = { pending: 0, completed: 0, total: 0 };
                    orderCounts.forEach((c: any) => {
                        orderResult.total += c.count; // ✅ total across all statuses
                        if (c._id === "pending") orderResult.pending = c.count;
                        if (c._id === "completed") orderResult.completed = c.count;
                    });

                    // ⭐ Claim performance for this month
                    const claimCounts = await Claim.aggregate([
                        {
                            $match: {
                                createdAt: { $gte: startDate, $lte: endDate },
                                assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId),
                            },
                        },
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 },
                            },
                        },
                    ]);

                    const claimResult = { pending: 0, completed: 0, total: 0 };
                    claimCounts.forEach((c: any) => {
                        claimResult.total += c.count; // ✅ total across all statuses
                        if (c._id === "pending") claimResult.pending = c.count;
                        if (c._id === "completed") claimResult.completed = c.count;
                    });

                    const monthName = startDate.toLocaleString("en-US", { month: "long" });

                    // format response object
                    finalData.push({
                        target,
                        achievement,
                        progress,
                        status: t.status,
                        performance,
                        orderResult, // {pending, completed, total}
                        claimResult, // {pending, completed, total}
                        month: monthName,
                        startDate,
                        endDate,
                    });
                }

                resolve({
                    msg: "Success",
                    data: finalData,
                });
            } catch (error: any) {
                reject(error.message);
            }
        });
    },



    getSalesAgentTarget: (
        salesAgentId: any,
        month: any,
        year: any,
        data: GetallArrgu // expects: { page?: number; limit?: number }
    ) => {
        return new Promise(async (resolve, reject) => {
            try {
                const result: any = await TargetSalesAgent.findOne({ salesAgentId });

                if (!result) {
                    return resolve({
                        result: [],
                        total: 0,
                        currentPage: data?.page || 1,
                        totalPages: 0,
                        message: "No target found",
                    });
                }

                let allTargets = result.targets || [];

                const monthInt = month ? Number(month) : null;
                const yearInt = year ? Number(year) : null;

                // ------------------------
                // FILTERING
                // ------------------------
                if (monthInt && yearInt) {
                    // CASE 1 → filter by month + year
                    const startDate = new Date(yearInt, monthInt - 1, 1);
                    const endDate = new Date(yearInt, monthInt, 0);

                    allTargets = allTargets.filter((t: any) => {
                        return t.startDate >= startDate && t.startDate <= endDate;
                    });
                } else if (yearInt && !monthInt) {
                    // CASE 2 → only year given
                    const startDate = new Date(yearInt, 0, 1);
                    const endDate = new Date(yearInt, 11, 31, 23, 59);

                    allTargets = allTargets.filter((t: any) => {
                        return t.startDate >= startDate && t.startDate <= endDate;
                    });
                } else if (monthInt && !yearInt) {
                    // CASE 3 → only month given
                    allTargets = allTargets.filter((t: any) => {
                        return new Date(t.startDate).getMonth() + 1 === monthInt;
                    });
                }

                // Optional: sort newest first before paginating
                allTargets = allTargets.sort(
                    (a: any, b: any) =>
                        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
                );

                // ------------------------
                // PAGINATION
                // ------------------------
                const page = data?.page ? Math.max(Number(data.page), 1) : 1;
                const limit = data?.limit ? Math.max(Number(data.limit), 1) : 10;

                const total = allTargets.length; // total after filtering
                const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

                const skip = (page - 1) * limit;
                const paginatedTargets = allTargets.slice(skip, skip + limit);

                // ------------------------
                // BUILD RESPONSE
                // ------------------------
                const finalData: any[] = [];

                for (const t of paginatedTargets) {
                    const startDate = new Date(t.startDate);
                    const endDate = new Date(t.endDate);

                    const target = t.target;
                    const achievement = t.achievement;

                    // progress percentage
                    const progress =
                        target > 0 ? Number(((achievement / target) * 100).toFixed(2)) : 0;

                    // performance
                    let performance = "poor";
                    if (progress >= 90) performance = "excellent";
                    else if (progress >= 70) performance = "good";
                    else if (progress >= 40) performance = "average";

                    // ⭐ Orders
                    const orderCounts = await Order.aggregate([
                        {
                            $match: {
                                createdAt: { $gte: startDate, $lte: endDate },
                                assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId),
                            },
                        },
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 },
                            },
                        },
                    ]);

                    const orderResult = { pending: 0, completed: 0, total: 0 };
                    orderCounts.forEach((c: any) => {
                        orderResult.total += c.count;
                        if (c._id === "pending") orderResult.pending = c.count;
                        if (c._id === "completed") orderResult.completed = c.count;
                    });

                    // ⭐ Claims
                    const claimCounts = await Claim.aggregate([
                        {
                            $match: {
                                createdAt: { $gte: startDate, $lte: endDate },
                                assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId),
                            },
                        },
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 },
                            },
                        },
                    ]);

                    const claimResult = { pending: 0, completed: 0, total: 0 };
                    claimCounts.forEach((c: any) => {
                        claimResult.total += c.count;
                        if (c._id === "pending") claimResult.pending = c.count;
                        if (c._id === "completed") claimResult.completed = c.count;
                    });

                    const monthName = startDate.toLocaleString("en-US", { month: "long" });

                    finalData.push({
                        target,
                        achievement,
                        progress,
                        status: t.status,
                        performance,
                        orderResult, // { pending, completed, total }
                        claimResult, // { pending, completed, total }
                        month: monthName,
                        startDate,
                        endDate,
                    });
                }

                // ✅ RESPONSE FORMAT LIKE YOUR CLAIMS API
                return resolve({
                    result: finalData,
                    total,
                    currentPage: page,
                    totalPages,
                    message: "Sales agent targets fetched successfully",
                });
            } catch (error: any) {
                reject(error.message);
            }
        });
    },






}

