

import { Claim } from "../../models/claim";
import { ClaimReqType } from "../../types/claim";
import { Order } from "../../models/order"
import { AgentKnowStatus, ClaimStatus, OrderStatus, USER_ROLES } from "../../utils/constants"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose";
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers";




export const vendorCliamService = {


    getAllClaimRequests: async (userData: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {


                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }


                const query: any = {
                    vendorId: new mongoose.Types.ObjectId(id)
                };

                if (data.status) {
                    query.status = data.status;
                }

                if (data.search) {
                    query.claimId = { $regex: data.search, $options: "i" };
                }

                if (data.startDate) {

                    query.createdAt = { $gte: new Date(data.startDate) };
                }

                if (data.endDate) {

                    query.createdAt = { $lte: new Date(data.endDate) };
                }


                // chekc this api access vendor employee and find his allow warehouse orders only 

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE && userData?.allowWareHouse?.length !== 0) {
                    query.warehouseId = {
                        $in: (userData?.allowWareHouse || []).map(
                            (wid: any) => new mongoose.Types.ObjectId(String(wid))
                        ),
                    };
                }

                const skip = (data.page - 1) * data.limit;

                let pipeline = [

                    {
                        $match: query
                    },
                    {
                        $lookup: {
                            from: "orders",
                            localField: "orderId",
                            foreignField: "_id",
                            as: "orderDetails"
                        }
                    },
                    {
                        $unwind: "$orderDetails"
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

                reject(error.message);
            }
        });
    },

    getClaimDetailsByID: async (claimId: any) => {

        return new Promise(async (resolve, reject) => {
            try {

                const claimDetails = await Claim.aggregate([

                    {
                        $match: { _id: new mongoose.Types.ObjectId(claimId) }
                    },
                    {
                        $lookup: {
                            from: "orders",
                            localField: "orderId",
                            foreignField: "_id",
                            as: "orderDetails"
                        }
                    },
                    {
                        $unwind: "$orderDetails"
                    },
                    {
                        $project: {
                            _id: 1,
                            orderId: 1,
                            status: 1,
                            reason: 1,
                            createdAt: 1,
                            orderDetails: {
                                _id: "$orderDetails._id",
                                orderNumber: "$orderDetails.orderNumber",
                                totalAmount: "$orderDetails.totalAmount",
                                status: "$orderDetails.status"
                            }
                        }
                    }
                ]);

                resolve(claimDetails[0]);

            } catch (error) {

                reject(error);
            }
        });


    },

    updateCliamStatus: async (claimId: any, data: { status: string, assignedto?: any, checkingRemarks?: string, attachedImgs: string[] }) => {
        return new Promise(async (resolve, reject) => {
            try {

                if (!data.checkingRemarks) {

                    throw new Error("add remark")
                }

                const updateData: any = { status: data.status, checkingRemarks: data.checkingRemarks };



                // if (data.status === ClaimStatus.IN_PROGRESS) {

                //     if (!data.assignedto) {

                //         throw new Error("please assign to a sales agent")
                //     }
                //     updateData.assignedToSalesAgent = data.assignedto
                //     updateData.assignedDate = new Date()
                // }



                if (data.status === ClaimStatus.REJECTED) {


                    updateData.rejectedDate = new Date();

                }



                if (data.status === ClaimStatus.APPROVED) {


                    updateData.approvedDate = new Date()
                }

                if (data.status === ClaimStatus.CANCELLED) {

                    updateData.cancelledDate = new Date()
                }

                if (data.status === ClaimStatus.VERIFIED) {

                    if (data.attachedImgs.length === 0) {

                        throw new Error("add stock images")
                    }

                    updateData.salesAgentAttchedImgUrls = data.attachedImgs
                    updateData.verifiedData = new Date()


                    
                }

                if (data.status === ClaimStatus.COMPLETED) {

                    updateData.completedDate = new Date()
                }


                const updatedClaim = await Claim.findByIdAndUpdate({ _id: claimId },
                    {
                        $set: updateData
                    },
                    {
                        new: true
                    }
                )

                if (!updatedClaim) {

                    throw new Error("Claim not found");
                }

                resolve({
                    updatedClaim,
                    message: `Claim status updated to ${status}`,

                });

            } catch (error: any) {

                reject(error.message);
            }
        });
    },


    deleteClaimById: async (claimId: string) => {

        return new Promise(async (resolve, reject) => {
            try {

                const claimRecord = await Claim.findById(claimId);

                if (!claimRecord) {

                    throw new Error("Claim not found");
                }
                claimRecord.isDelated = true
                claimRecord.deletedDate = new Date()

                await claimRecord.save()

                resolve({
                    message: "Claim deleted successfully",

                });

            } catch (error: any) {

                reject(error.message);
            }
        });
    },






}