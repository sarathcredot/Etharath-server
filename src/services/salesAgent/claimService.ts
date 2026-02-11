

import { Claim } from "../../models/claim";
import { ClaimReqType, UpdateClaimStstus } from "../../types/claim";
import { Order } from "../../models/order"
import { AgentKnowStatus, ClaimStatus, OrderStatus } from "../../utils/constants"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose";
import { TemporaryUser } from "../../models/temporaryUser";
import { ProductStockVender } from "../../models/product"
import { TemporaryOrder } from "../../models/temporaryorder"
import { promise } from "zod";
import { User } from "../../models/user";
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers";
import { error } from "console";


export type Icreateclaim = {

    userExist: boolean,
    userId?: mongoose.Types.ObjectId,
    userDetails: {
        userName: string,
        phoneNumber: string,
        email?: string,
        address: string,
        location: string
    }

    orderExist: boolean,
    claimProductQuantity: number,
    orderId?: mongoose.Types.ObjectId,
    orderDetails: {

        stockId: mongoose.Types.ObjectId,
        quantity: number,
        price: number,
        orderDate: string,
        deliveryDate: string,
        note: string

    }
}



export const salesAgentClaimService = {


    getAllClaimsByLocation: async (salesAgentId: any, { limit, page, search }: GetallArrgu) => {


        return new Promise(async (resolve, reject) => {

            try {



                const salesAgentDetails: any = await User.findById(salesAgentId)

                const query: any = { vendorId: new mongoose.Types.ObjectId(salesAgentDetails.salesAgentOwner), isDelated: { $ne: true } }

                // const res = await Claim.find(query)

                // console.log("clim", res)

                const skip = (page - 1) * limit;

                if (search) {
                    query.claimId = { $regex: search, $options: "i" };
                }


                const pipelineOld: any = [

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
                            // assignedToSalesAgent: { $exists: false }
                            $or: [
                                { assignedToSalesAgent: { $exists: false } },
                                { assignedToSalesAgent: null }
                            ]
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
                            from: "kycs",
                            localField: "orderDetails.vendorId",
                            foreignField: "createdBy",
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
                            from: "kycs",
                            localField: "orderDetails.vendorId",
                            foreignField: "createdBy",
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
                    { $limit: limit },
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
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Claims fetched successfully",
                });




            } catch (error: any) {

                reject(error.message)
            }

        });
    },

    getAllAssignedMyClaims: async (salesAgentId: any, { limit, page, search, status }: GetallArrgu) => {


        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId), isDelated: { $ne: true } }

                if (status) {
                    query.status = status
                } else {

                    query.status = { $in: ["pending", "in-progress", "verified", "approved",] }
                }

                const skip = (page - 1) * limit;

                if (search) {
                    query.claimId = { $regex: search, $options: "i" };
                }

                const pipeline: any = [

                    { $match: query },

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
                            from: "kycs",
                            localField: "orderDetails.vendorId",
                            foreignField: "createdBy",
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
                    { $limit: limit },
                ];

                // Count total matching docs
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];

                const [claims, countResult] = await Promise.all([

                    Claim.aggregate(dataPipeline),
                    Claim.aggregate(countPipeline)

                ])

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: claims,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Claims fetched successfully",
                });




            } catch (error: any) {

                reject(error.message)
            }

        });
    },

    getAllAssignedMyClaimsHistory: async (salesAgentId: any, { limit, page, search, status }: GetallArrgu) => {


        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId), isDelated: { $ne: true } }

                if (status) {
                    query.status = status
                } else {

                    query.status = { $in: ["completed", "rejected", "cancelled"] }
                }

                const skip = (page - 1) * limit;

                if (search) {
                    query.claimId = { $regex: search, $options: "i" };
                }

                const pipeline: any = [

                    { $match: query },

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
                            from: "kycs",
                            localField: "orderDetails.vendorId",
                            foreignField: "createdBy",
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
                    { $limit: limit },
                ];

                // Count total matching docs
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];

                const [claims, countResult] = await Promise.all([

                    Claim.aggregate(dataPipeline),
                    Claim.aggregate(countPipeline)

                ])

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: claims,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Claims fetched successfully",
                });




            } catch (error: any) {

                reject(error.message)
            }

        });
    },

    claimSelfAssigned: async (salesAgentId: any, claimId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                const claimDetails = await Claim.findById(claimId)


                if (!claimDetails) {

                    throw new Error("Claim request not found")
                }

                claimDetails.assignedToSalesAgent = salesAgentId
                // claimDetails.status = ClaimStatus.IN_PROGRESS
                claimDetails.assignedDate = new Date()
                claimDetails.agentStatus = AgentKnowStatus.ASSIGNED

                const result = await claimDetails.save()


                let agentUsersRecord = await AgentAssignedUsers.findOne({ salesAgentId: salesAgentId });

                if (!agentUsersRecord) {
                    // Create new record if not exists
                    agentUsersRecord = new AgentAssignedUsers({
                        salesAgentId: salesAgentId,
                        assignedUsers: [{
                            userId: claimDetails?.userId
                        }]
                    });
                    await agentUsersRecord.save();

                } else {

                    //  Check if this user is already assigned
                    const alreadyAssigned = agentUsersRecord.assignedUsers.some(
                        (assigned: any) => assigned.userId.toString() === claimDetails?.userId.toString()
                    );

                    //  Add user if not already assigned
                    if (!alreadyAssigned) {
                        agentUsersRecord.assignedUsers.push({ userId: claimDetails?.userId });
                        await agentUsersRecord.save();
                    }

                }

                resolve(result)



            } catch (error: any) {
                console.log(error)

                reject(error.message)

            }
        })

    },

    claimSelfDrop: async (salesAgentId: any, claimId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Claim.findOneAndUpdate({ _id: claimId, assignedToSalesAgent: salesAgentId },
                    {
                        $set: {
                            assignedToSalesAgent: null,
                            assignedDate: null,
                            // status: ClaimStatus.PENDING,
                            agentStatus: AgentKnowStatus.NEW
                        }
                    },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("Claim not found")
                }

                // remove this claim request by user sales agent preference

                // await AgentAssignedUsers.updateOne({ salesAgentId },
                //     {
                //         $pull: { assignedUsers: { userId: result?.userId } }
                //     }
                // )


                resolve(result)

            } catch (error: any) {

                reject(error.message)

            }

        })
    },

    getClaimDetailsByID: async (claimId: any) => {

        return new Promise(async (resolve, reject) => {
            try {


                const pipeline: any = [

                    { $match: { _id: new mongoose.Types.ObjectId(claimId) } },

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
                            from: "kycs",
                            localField: "orderDetails.vendorId",
                            foreignField: "createdBy",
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

                const result = await Claim.aggregate(pipeline)

                if (result.length === 0) {

                    throw new Error("Claim not found")
                }

                resolve(result[0])


            } catch (error) {

                reject(error);
            }
        });


    },

    updateCliamStatus: async (claimId: any, data: UpdateClaimStstus) => {
        return new Promise(async (resolve, reject) => {
            try {


                const claimData = await Claim.findById(claimId)
                const order1: any = await Order.findById(claimData?.orderId)
                const order2: any = await TemporaryOrder.findById(claimData?.orderId)

                const orderData = order1 || order2


                if (!claimData) {
                    throw new Error("Claim not found");
                }

                if (!data.status) {
                    throw new Error("Please select status")
                }

                if (!data.checkingRemarks) {

                    throw new Error("add remark")
                }

                const updateData: any = { agentStatus: AgentKnowStatus.DUPDATED, status: data.status, checkingRemarks: data.checkingRemarks, balanceThreshold: data?.balanceThreshold };

                // if (claimData.status !== ClaimStatus.CANCELLED && claimData.status !== ClaimStatus.COMPLETED) {

                //     if (claimData.status === ClaimStatus.REJECTED) {

                //         const imgsF: any = claimData.salesAgentAttchedOfficialImgs;

                //         const requiredFieldsF = [
                //             "fullTyrePicture",
                //             "brandName",
                //             "seriaNo",
                //             "dOT",
                //             "pattern"


                //         ]

                //         for (const field of requiredFieldsF) {
                //             if (!imgsF[field]) {
                //                 throw new Error(`${field} is required for rejected claim`);
                //             }
                //         }
                //         const imgsD: any = claimData.salesAgentAttchedDefectiveImgs;

                //         if (!imgsD) {
                //             throw new Error("Defective tyre images are required");
                //         }


                //     } else {

                //         const imgsF: any = claimData.salesAgentAttchedOfficialImgs;

                //         const requiredFieldsF = [
                //             "fullTyrePicture",
                //             "brandName",
                //             "seriaNo",
                //             "dOT",
                //             "pattern"


                //         ]

                //         for (const field of requiredFieldsF) {
                //             if (!imgsF[field]) {
                //                 throw new Error(`${field} is required for rejected claim`);
                //             }
                //         }
                //         const imgsD: any = claimData.salesAgentAttchedDefectiveImgs;

                //         if (!imgsD) {
                //             throw new Error("Defective tyre images are required");
                //         }

                //         const requiredFields = [
                //             "tyreTread",
                //             "defectPicture1",
                //             "defectPicture2",
                //             "innerlinePicture",
                //             "treadDept1",
                //             "treadDept2",
                //             "treadDept3",
                //             "treadDept4"
                //         ];

                //         for (const field of requiredFields) {
                //             if (!imgsD[field]) {
                //                 throw new Error(`${field} image is required`);
                //             }
                //         }
                //     }

                // }

                if (claimData.status === ClaimStatus.VERIFIED || claimData.status === ClaimStatus.REJECTED || claimData.status === ClaimStatus.COMPLETED) {

                    const imgsF: any = claimData.salesAgentAttchedOfficialImgs;

                    const requiredFieldsF = [
                        "fullTyrePicture",
                        "brandName",
                        "seriaNo",
                        "dOT",
                        "pattern"


                    ]

                    for (const field of requiredFieldsF) {
                        if (!imgsF[field]) {
                            throw new Error(`${field} is required for rejected claim`);
                        }
                    }
                    const imgsD: any = claimData.salesAgentAttchedDefectiveImgs;

                    if (!imgsD) {
                        throw new Error("Defective tyre images are required");
                    }

                    const requiredFields = [
                        "tyreTread",
                        "defectPicture1",
                        "defectPicture2",
                        "innerlinePicture",
                        "treadDept1",
                        "treadDept2",
                        "treadDept3",
                        "treadDept4"
                    ];

                    for (const field of requiredFields) {
                        if (!imgsD[field]) {
                            throw new Error(`${field} image is required`);
                        }
                    }


                }


                if (data.status === ClaimStatus.VERIFIED) {

                    updateData.salesAgentAttchedDefectiveImgs = data.salesAgentAttchedDefectiveImgs
                    updateData.salesAgentAttchedOfficialImgs = data.salesAgentAttchedOfficialImgs
                    updateData.verifiedData = new Date()


                    // rtd otd calculation

                    // first check claim quantity and grouped  quantity are same

                    let totalGroupedQty = 0;
                    for (const t of data.groupedClaimQuantity) {
                        totalGroupedQty += t.quantity;
                    }

                    if (totalGroupedQty !== claimData.claimProductQuantity) {

                        throw new Error("Total grouped quantity must be equal to claim product quantity")
                    }

                    const salesPrice = orderData?.price;

                    let totalRefundAmount = 0;
                    let totalClaimQty = 0;
                    updateData.groupedClaimQuantity = []

                    for (const t of data.groupedClaimQuantity) {
                        const refundPerTyre = (t.rtd / t.otd) * salesPrice;
                        totalRefundAmount += refundPerTyre * t.quantity;
                        totalClaimQty += t.quantity;

                        updateData.groupedClaimQuantity.push({
                            otd: t.otd,
                            rtd: t.rtd,
                            quantity: t.quantity,
                            refundAmount: + (refundPerTyre * t.quantity).toFixed(2),
                            refundValue: `${((t.otd / t.rtd) * 100).toFixed(2)}%`
                        })

                    }

                    const totalClaimBase = salesPrice * totalClaimQty;
                    const overallRefundValue = (totalRefundAmount / totalClaimBase) * 100;

                    updateData.refundAmount = +totalRefundAmount.toFixed(2);
                    updateData.refundValue = `${overallRefundValue.toFixed(2)}%`;

                }

                if (data.status === ClaimStatus.COMPLETED) {

                    if (claimData.status !== ClaimStatus.APPROVED) {

                        throw new Error("you cant update this claim status to completed")
                    }

                    updateData.completedDate = new Date()
                }


                if (claimData.status === ClaimStatus.REJECTED) {

                    updateData.salesAgentAttchedDefectiveImgs = data.salesAgentAttchedDefectiveImgs
                    updateData.salesAgentAttchedOfficialImgs = data.salesAgentAttchedOfficialImgs
                    updateData.rejectedDate = new Date()

                }


                if (data.status === ClaimStatus.CANCELLED) {

                    updateData.cancelledDate = new Date()
                }

                const updatedClaim = await Claim.findByIdAndUpdate(claimId, updateData, { new: true });

                resolve({
                    updatedClaim,
                    message: `Claim status updated to ${data.status}`,

                });

            } catch (error: any) {

                reject(error.message);
            }
        });
    },


    // create claim

    createCliamRequest: async (salesAgentId: any, data: Icreateclaim) => {

        return new Promise(async (resolve, reject) => {

            try {

                if (data.userExist && !data.userId) {

                    throw new Error("Select user for claim request")
                }

                // check  user exist or not

                if (!data.userExist) {

                    // create temporary user

                    const tempUser = new TemporaryUser({
                        userName: data.userDetails.userName,
                        phoneNumber: data.userDetails.phoneNumber,
                        email: data.userDetails.email,
                        address: data.userDetails.address,
                        location: data.userDetails.location,
                        createdBy: salesAgentId
                    })

                    const tempUserResult = await tempUser.save()

                    data.userId = new mongoose.Types.ObjectId(tempUserResult._id)

                }


                // check order details 

                if (data.orderExist && !data.orderId) {

                    throw new Error("Select a order for claim request")
                }

                if (data.orderExist) {

                    // check order details

                    const orderDetails = await Order.findById(data.orderId)

                    if (!orderDetails) {

                        throw new Error("Selected order not found")
                    }

                    // check order delivery status

                    if (orderDetails.status !== OrderStatus.DELIVERED) {

                        throw new Error("Only delivered orders are eligible for claim")
                    }

                    // check this claim is already requested for this order

                    const existingClaim = await Claim.findOne({ orderId: data.orderId, status: ClaimStatus.PENDING })

                    if (existingClaim) {
                        throw new Error("Claim already requested for this order")
                    }

                    // check this claim product quantity is less than or equal to order product quantity

                    if (data.claimProductQuantity > orderDetails.quantity) {

                        throw new Error("Claim product quantity is greater than your order product quantity")
                    }


                    // check claim perioud

                    const currentDate = new Date();
                    const deliveryDate = new Date(orderDetails.deliveryDate);
                    const warrantyPeriod = orderDetails.warrantyPeriod;
                    let warrantyExpiryDate: Date;


                    if (orderDetails.warranty_type === "year") {
                        // Convert years to months
                        const totalMonths = warrantyPeriod * 12;
                        warrantyExpiryDate = new Date(
                            deliveryDate.getFullYear(),
                            deliveryDate.getMonth() + totalMonths,
                            deliveryDate.getDate()
                        );
                    } else {
                        // months (fractional)
                        warrantyExpiryDate = new Date(
                            deliveryDate.getFullYear(),
                            deliveryDate.getMonth() + warrantyPeriod,
                            deliveryDate.getDate()
                        );
                    }


                    const isWarrantyValid = currentDate <= warrantyExpiryDate;

                    if (!isWarrantyValid) {

                        throw new Error(`Warranty period has expired on ${warrantyExpiryDate}. You cannot request a claim for this order.`)
                    }

                    // create claim
                    const claim = new Claim({

                        orderId: data.orderId,
                        assignedToSalesAgent: salesAgentId,
                        assignedDate: new Date(),
                        // status: ClaimStatus.IN_PROGRESS,
                        agentStatus: AgentKnowStatus.ASSIGNED,
                        claimProductQuantity: data.claimProductQuantity,
                        vendorId: orderDetails.vendorId,
                        warehouseId: orderDetails.warehouseId,
                        userId: data.userId,
                        claimId: `CLM-${Math.floor(100000 + Math.random() * 900000)}`,
                        createdBy: salesAgentId,

                    });
                    const result = await claim.save();
                    resolve(result);

                } else {

                    // check selected stock details 

                    const stockDetails = await ProductStockVender.findById(data?.orderDetails?.stockId)

                    if (!stockDetails) {

                        throw new Error("Selected stock not found")
                    }

                    //  check stock's order quantity

                    if (data.orderDetails.quantity === 0) {

                        throw new Error("Enter valid order quantity")
                    }

                    // check warranty period

                    const currentDate = new Date();
                    const deliveryDate = new Date(data?.orderDetails?.deliveryDate);
                    const warrantyPeriod = stockDetails.warrantyPeriod;
                    let warrantyExpiryDate: Date;


                    if (stockDetails.warranty_type === "year") {
                        // Convert years to months
                        const totalMonths = warrantyPeriod * 12;
                        warrantyExpiryDate = new Date(
                            deliveryDate.getFullYear(),
                            deliveryDate.getMonth() + totalMonths,
                            deliveryDate.getDate()
                        );
                    } else {
                        // months (fractional)
                        warrantyExpiryDate = new Date(
                            deliveryDate.getFullYear(),
                            deliveryDate.getMonth() + warrantyPeriod,
                            deliveryDate.getDate()
                        );
                    }


                    const isWarrantyValid = currentDate <= warrantyExpiryDate;

                    if (!isWarrantyValid) {

                        throw new Error(`Warranty period has expired on ${warrantyExpiryDate}. You cannot request a claim for this order.`)
                    }


                    // create temporary order


                    const tempOrder = new TemporaryOrder({
                        userId: data.userId,
                        stockIdByVendor: data?.orderDetails?.stockId,
                        vendorId: stockDetails.requestedBy,
                        quantity: data?.orderDetails?.quantity,
                        orderDate: data?.orderDetails?.orderDate,
                        deliveryDate: data?.orderDetails?.deliveryDate,
                        note: data?.orderDetails?.note,
                        createdBy: salesAgentId
                    })

                    const tempOrderResult = await tempOrder.save()

                    data.orderId = new mongoose.Types.ObjectId(tempOrderResult._id)



                    // create claim
                    const claim = new Claim({

                        orderId: data.orderId,
                        assignedToSalesAgent: salesAgentId,
                        // status: ClaimStatus.IN_PROGRESS,
                        assignedDate: new Date(),
                        claimProductQuantity: data?.orderDetails?.quantity,
                        vendorId: stockDetails.requestedBy,
                        userId: data.userId,
                        claimId: `CLM-${Math.floor(100000 + Math.random() * 900000)}`,
                        createdBy: salesAgentId,

                    });
                    const result = await claim.save();

                    resolve(result);

                }

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    getAllCreatedClaims: async (salesAgentId: any, { limit, page, search }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { createdBy: new mongoose.Types.ObjectId(salesAgentId) }

                const skip = (page - 1) * limit;

                const pipeline: any = [

                    { $match: query },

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

                if (search) {
                    query.claimId = { $regex: search, $options: "i" };
                }


                // Fetch paginated data
                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: limit },
                ];

                // Count total matching docs
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];

                const [claims, countResult] = await Promise.all([

                    Claim.aggregate(dataPipeline),
                    Claim.aggregate(countPipeline)

                ])

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: claims,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Claims fetched successfully",
                });




            } catch (error: any) {

                reject(error.message)
            }
        })
    }




}

