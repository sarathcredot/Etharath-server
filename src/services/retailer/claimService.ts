
import { request } from "http"
import { Claim } from "../../models/claim";
import { ClaimReqType } from "../../types/claim";
import { Order } from "../../models/order"
import { AgentKnowStatus, ClaimStatus, OrderStatus } from "../../utils/constants"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose";
import { error } from "console";
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers";


export const retailerClaimService = {



    requestClaim: async (userId: string, claimData: ClaimReqType) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check this order status is deliveryed 

                const orderDetails = await Order.findOne({ _id: claimData.orderId })

                if (orderDetails?.status !== OrderStatus.DELIVERED) {

                    throw new Error("You cant't request claim for this order, because this order is not delivered yet")
                }

                // check this claim is already requested for this order

                const existingClaim = await Claim.findOne({ orderId: claimData.orderId, status: ClaimStatus.PENDING })

                if (existingClaim) {
                    throw new Error("Claim already requested for this order")
                }

                // check this claim product quantity is less than or equal to order product quantity

                if (claimData.claimProductQuantity > orderDetails.quantity) {

                    throw new Error("Claim product quantity is greater than your order product quantity")
                }

                // check is user upload images

                // const imgsF: any = claimData.userAttchedOfficialImgs;

                // const requiredFieldsF = [
                //     "fullTyrePicture",
                //     "brandName",
                //     "seriaNo",
                //     "dOT",
                //     "pattern"


                // ]

                // for (const field of requiredFieldsF) {
                //     if (!imgsF[field]) {
                //         throw new Error(`${field} is required for rejected claim`);
                //     }
                // }
                // const imgsD: any = claimData.userAttchedDefectiveImgs;

                // if (!imgsD) {
                //     throw new Error("Defective tyre images are required");
                // }

                // const requiredFields = [
                //     "tyreTread",
                //     "defectPicture1",
                //     "defectPicture2",
                //     "innerlinePicture",
                //     "treadDept1",
                //     "treadDept2",
                //     "treadDept3",
                //     "treadDept4"
                // ];

                // for (const field of requiredFields) {
                //     if (!imgsD[field]) {
                //         throw new Error(`${field} image is required`);
                //     }
                // }


                if (claimData?.userAttchedImgs?.length === 0) {

                    throw new Error("Please attach images");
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

                    ...claimData,
                    vendorId: orderDetails.vendorId,
                    warehouseId: orderDetails.warehouseId,
                    userId: userId,
                    claimId: `CLM-${Math.floor(100000 + Math.random() * 900000)}`

                });
                const result: any = await claim.save();

                // check is this user assign a sales agent 

                const existing = await AgentAssignedUsers.findOne({
                    "assignedUsers.userId": userId
                });

                if (existing) {
                    const salesAgentId = existing.salesAgentId;
                    // order assigned sales agent
                    result.assignedToSalesAgent = salesAgentId;
                    // result.status=ClaimStatus.IN_PROGRESS
                    result.assignedDate = new Date();
                    result.agentStatus = AgentKnowStatus.ASSIGNED
                    result.assignedDate = new Date(),
                        await result.save();
                }


                resolve(result);

            } catch (error: any) {
                reject(error);
            }
        });
    },

    getAllClaimRequests: async (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {

                const query: any = {
                    userId: new mongoose.Types.ObjectId(userId)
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



                const skip = (data.page - 1) * data.limit;
                const [cliams, total] = await Promise.all([

                    Claim.aggregate([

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
                                from: "kycs",
                                localField: "vendorId",
                                foreignField: "createdBy",
                                as: "vendorDetails"
                            }
                        },
                        {
                            $unwind: "$vendorDetails"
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
                        // {
                        //     $project: {
                        //         _id: 1,
                        //         orderId: 1,
                        //         status: 1,
                        //         reason: 1,
                        //         createdAt: 1,
                        //         requestedDate: 1,
                        //         orderDetails: {
                        //             _id: "$orderDetails._id",
                        //             orderNumber: "$orderDetails.orderNumber",
                        //             totalAmount: "$orderDetails.totalAmount",
                        //             status: "$orderDetails.status"
                        //         }
                        //     }
                        // },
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

                    Claim.countDocuments(query)
                ])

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









}