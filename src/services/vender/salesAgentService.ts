
import { User } from "../../models/user"
import { USER_ROLES, VERIFY_STATUS } from "../../utils/constants"
import { UserReqType } from "../../types/userTypes"
import moment from "moment"
import { TargetSalesAgent } from "../../models/targetSalesAgent"
import { Claim } from "../../models/claim"
import { Order } from "../../models/order"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose"
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers"


export const vendorSalesAgentService = {

    getSalesAgents: async (userData: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }


                const result = await User.find({ salesAgentOwner: id })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    createSalesAgent: async (userData: any, data: UserReqType) => {


        return new Promise(async (resolve, reject) => {


            try {


                // if (data.role !== USER_ROLES.SALES_EXECUTIVE) {
                //     throw new Error("Invalid role selected ");
                // }

                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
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
                    salesAgentOwner: vendorId,
                    role: USER_ROLES.SALES_EXECUTIVE,
                    isVerified: VERIFY_STATUS.APPROVED
                })

                const result = await final.save()

                // cretae a target 

                const startDate = moment().startOf("month").toDate();
                const endDate = moment().endOf("month").toDate();

                const newTargetDoc = new TargetSalesAgent({
                    salesAgentId: result._id,
                    targets: [
                        {
                            startDate,
                            endDate,
                            target: data.salesAgentTarget || 0,
                            achievement: 0,
                            status: "pending"
                        }
                    ]
                });

                await newTargetDoc.save();


                resolve(result)

            } catch (error: any) {
                console.log(error)

                reject(error)
            }
        })


    },

    getSalesAgentById: (salesAgentId: any) => {

        return new Promise(async (resolve, reject) => {
            try {
                const salesAgent = await User.findById(salesAgentId)

                if (!salesAgent) {
                    throw new Error("Sales Agent not found");
                }

                resolve(salesAgent);
            } catch (error: any) {
                reject(error.message);
            }
        })
    },
    updateSalesAgentById: (salesAgentId: any, data: any) => {

        return new Promise(async (resolve, reject) => {
            try {
                const salesAgent = await User.findByIdAndUpdate(salesAgentId,
                    { ...data, isSuspend: data?.isSuspend !== "Active" },
                    { new: true }
                )

                if (!salesAgent) {
                    throw new Error("Sales Agent not found");
                }

                resolve(salesAgent);
            } catch (error: any) {
                console.log(error)
                reject(error);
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

    updateSalesAgentTarget: (salesAgentId: any, newTarget: any) => {

        return new Promise(async (resolve, reject) => {
            try {
                const updatedUser = await User.findByIdAndUpdate(
                    salesAgentId,
                    { salesAgentTarget: newTarget },
                    { new: true }
                );

                if (!updatedUser) {
                    throw new Error("Sales agent not found");

                }

                const startDate = moment().startOf("month").toDate();
                const endDate = moment().endOf("month").toDate();

                const agentTarget = await TargetSalesAgent.findOne({
                    salesAgentId,
                    "targets.startDate": startDate
                });
                if (agentTarget) {
                    await TargetSalesAgent.updateOne(
                        {
                            salesAgentId,
                            "targets.startDate": startDate
                        },
                        {
                            $set: {
                                "targets.$.target": newTarget
                            }
                        }
                    );

                    resolve({})
                } else {

                    await TargetSalesAgent.updateOne(
                        { salesAgentId },
                        {
                            $push: {
                                targets: {
                                    startDate,
                                    endDate,
                                    target: newTarget,
                                    achievement: 0,
                                    status: "pending"
                                }
                            }
                        },
                        { upsert: true }
                    );

                    resolve({})
                }


            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    getSalesAgentTarget: (salesAgentId: any, month: any, year: any) => {

        return new Promise(async (resolve, reject) => {
            try {

                const result: any = await TargetSalesAgent.findOne({ salesAgentId: salesAgentId })

                if (!result) {

                    resolve({
                        msg: "No target found",
                        data: null
                    })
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
                    const startDate = new Date(yearInt, 0, 1);         // Jan 1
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


                const finalData = [];

                for (const t of allTargets) {

                    const startDate = t.startDate;
                    const endDate = t.endDate;

                    const target = t.target;
                    const achievement = t.achievement;

                    // progress percentage
                    const progress = target > 0 ? Number(((achievement / target) * 100).toFixed(2)) : 0;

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

                    const orderResult = { pending: 0, completed: 0 };
                    orderCounts.forEach((c) => {
                        if (c._id === "pending") orderResult.pending = c.count;
                        if (c._id === "completed") orderResult.completed = c.count;
                    });

                    // ⭐ Claim performance for this month
                    const claimCounts = await Claim.aggregate([
                        {
                            $match: {
                                createdAt: { $gte: startDate, $lte: endDate },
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

                    const claimResult = { pending: 0, completed: 0 };
                    claimCounts.forEach((c) => {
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
                        orderResult,
                        claimResult,
                        month: monthName,
                        startDate,
                        endDate
                    });
                }

                resolve({
                    msg: "Success",
                    data: finalData
                });






            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllAssignedOrdersbySalesAgent: (salesAgentId: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId) };
                if (data.status) {
                    query.status = data.status;
                }
                if (data.search) {
                    query.$or = [
                        { orderId: { $regex: data.search, $options: "i" } },
                    ]
                }
                const skip = (data.page - 1) * data.limit;

                const pipeline: any = [

                    { $match: query },
                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "stockIdByVendor",
                            foreignField: "_id",
                            as: "stockDetails",
                        },
                    },
                    { $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },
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

    getAllAssignedClaimsBySalesAgent: (salesAgentId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId) };
                if (data.status) {
                    query.status = data.status;
                }
                if (data.search) {
                    query.$or = [
                        { claimId: { $regex: data.search, $options: "i" } },
                    ]
                }
                const skip = (data.page - 1) * data.limit;

                const pipeline: any = [

                    { $match: query },
                    {
                        $lookup: {
                            from: "orders",
                            localField: "orderId",
                            foreignField: "_id",
                            as: "orderDetails"
                        }
                    },
                    {
                        $unwind: { path: "$orderDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "stockIdByVendor",
                            foreignField: "_id",
                            as: "stockDetails",
                        },
                    },
                    { $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },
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

                const [claims, countResult] = await Promise.all([
                    Claim.aggregate(dataPipeline),
                    Claim.aggregate(countPipeline),
                ]);

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: claims,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Claims fetched successfully",
                });
            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    getallAssignedCustomersBySalesAgent: (salesAgentId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { salesAgentId: new mongoose.Types.ObjectId(salesAgentId) };

                if (data.search) {
                    query.$or = [
                        { userName: { $regex: data.search, $options: "i" } },

                    ]
                }
                const skip = (data.page - 1) * data.limit;


                const pipeline: any = [
                    { $match: query },
                    {
                        $unwind: "$assignedUsers"
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "assignedUsers.userId",
                            foreignField: "_id",
                            as: "userDetails"
                        }
                    },
                    {
                        $lookup: {
                            from: "temporaryusers",
                            localField: "assignedUsers.userId",
                            foreignField: "_id",
                            as: "tempUserDetails"
                        }
                    },
                    {
                        $addFields: {
                            finalUser: {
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
                            _id: 0,
                            salesAgentId: 1,
                            userId: "$assignedUsers.userId",
                            userInfo: "$finalUser"
                        }
                    }
                ];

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

                const [claims, countResult] = await Promise.all([
                    AgentAssignedUsers.aggregate(dataPipeline),
                    AgentAssignedUsers.aggregate(countPipeline),
                ]);

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: claims,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Customer fetched successfully",
                });


            } catch (error: any) {


                reject(error.message)
            }
        })
    }




}




