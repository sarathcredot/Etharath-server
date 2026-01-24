

import { Claim } from "../../models/claim";
import { ClaimReqType, UpdateClaimStstus } from "../../types/claim";
import { Order } from "../../models/order"
import { AgentKnowStatus, ClaimStatus, OrderStatus, USER_ROLES } from "../../utils/constants"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose";
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers";
import { Icreateclaim } from "../salesAgent/claimService";
import { TemporaryUser } from "../../models/temporaryUser";
import { ProductStockVender } from "../../models/product";
import { TemporaryOrder } from "../../models/temporaryorder";
import { CustomerOfVendor } from "../../models/customerOfVendor";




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
                            from: "warehouses",
                            localField: "orderDetails.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },

                    {
                        $unwind: { path: "$warehouseDetails", preserveNullAndEmptyArrays: true }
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


                    // product details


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
                    // agent details
                    {
                        $lookup: {
                            from: "users",
                            localField: "assignedToSalesAgent",
                            foreignField: "_id",
                            as: "agentDetails"
                        }
                    },

                    {
                        $unwind: { path: "$agentDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "userId",
                            foreignField: "createdBy",
                            as: "kycDetails",
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },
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
                            from: "warehouses",
                            localField: "orderDetails.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },

                    {
                        $unwind: { path: "$warehouseDetails", preserveNullAndEmptyArrays: true }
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


                    // product details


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
                    // agent details
                    {
                        $lookup: {
                            from: "users",
                            localField: "assignedToSalesAgent",
                            foreignField: "_id",
                            as: "agentDetails"
                        }
                    },

                    {
                        $unwind: { path: "$agentDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "userId",
                            foreignField: "createdBy",
                            as: "kycDetails",
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },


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

    updateCliamStatus: async (claimId: any, data: UpdateClaimStstus) => {
        return new Promise(async (resolve, reject) => {
            try {


                const claimData = await Claim.findById(claimId)
                const orderData: any = await Order.findById(claimData?.orderId)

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

                if (claimData.status !== ClaimStatus.CANCELLED && claimData.status !== ClaimStatus.COMPLETED) {

                    if (claimData.status === ClaimStatus.REJECTED) {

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


                    } else {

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

                }


                if (data.status === ClaimStatus.VERIFIED) {

                    updateData.salesAgentAttchedDefectiveImgs = data.salesAgentAttchedDefectiveImgs
                    updateData.salesAgentAttchedOfficialImgs = data.salesAgentAttchedOfficialImgs
                    updateData.verifiedData = new Date()

                    // rtd otd calculation

                    // first check claim quantity and grouped  quantity are same

                    // let totalGroupedQty = 0;
                    // for (const t of data.groupedClaimQuantity) {
                    //     totalGroupedQty += t.quantity;
                    // }

                    // if (totalGroupedQty !== claimData.claimProductQuantity) {

                    //     throw new Error("Total grouped quantity must be equal to claim product quantity")
                    // }

                    // const salesPrice = orderData?.price;

                    // let totalRefundAmount = 0;
                    // let totalClaimQty = 0;
                    // updateData.groupedClaimQuantity = []

                    // for (const t of data.groupedClaimQuantity) {
                    //     const refundPerTyre = (t.rtd / t.otd) * salesPrice;
                    //     totalRefundAmount += refundPerTyre * t.quantity;
                    //     totalClaimQty += t.quantity;

                    //     updateData.groupedClaimQuantity.push({
                    //         otd: t.otd,
                    //         rtd: t.rtd,
                    //         quantity: t.quantity,
                    //         refundAmount: + (refundPerTyre * t.quantity).toFixed(2),
                    //         refundValue: `${((t.otd / t.rtd) * 100).toFixed(2)}%`
                    //     })

                    // }

                    // const totalClaimBase = salesPrice * totalClaimQty;
                    // const overallRefundValue = (totalRefundAmount / totalClaimBase) * 100;

                    // updateData.refundAmount = +totalRefundAmount.toFixed(2);
                    // updateData.refundValue = `${overallRefundValue.toFixed(2)}%`;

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


    createCliamRequest: async (userData: any, data: Icreateclaim) => {

        return new Promise(async (resolve, reject) => {

            try {


                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }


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
                        createdBy: id
                    })

                    const tempUserResult = await tempUser.save()

                    data.userId = new mongoose.Types.ObjectId(tempUserResult._id)

                    // add this user to vendor's customer list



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

                    let salesAgent: any

                    if (data.userExist) {
                        const agent = await AgentAssignedUsers.findOne({
                            "assignedUsers.userId": data.userId
                        });

                        if (agent) {
                            salesAgent = agent.salesAgentId
                        }

                    }


                    // create claim
                    const claim = new Claim({

                        orderId: data.orderId,
                        assignedToSalesAgent: salesAgent ? salesAgent : null,
                        assignedDate: new Date(),
                        // status: ClaimStatus.IN_PROGRESS,
                        agentStatus: AgentKnowStatus.ASSIGNED,
                        claimProductQuantity: data.claimProductQuantity,
                        vendorId: orderDetails.vendorId,
                        warehouseId: orderDetails.warehouseId,
                        userId: data.userId,
                        claimId: `CLM-${Math.floor(100000 + Math.random() * 900000)}`,
                        createdBy: id,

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
                        createdBy: id
                    })

                    const tempOrderResult = await tempOrder.save()

                    data.orderId = new mongoose.Types.ObjectId(tempOrderResult._id)

                    let salesAgent: any

                    if (data.userExist) {
                        const agent = await AgentAssignedUsers.findOne({
                            "assignedUsers.userId": data.userId
                        });

                        if (agent) {
                            salesAgent = agent.salesAgentId
                        }

                    }

                    // create claim
                    const claim = new Claim({

                        orderId: data.orderId,
                        assignedToSalesAgent: salesAgent ? salesAgent : null,
                        // status: ClaimStatus.IN_PROGRESS,
                        assignedDate: new Date(),
                        claimProductQuantity: data?.orderDetails?.quantity,
                        vendorId: stockDetails.requestedBy,
                        userId: data.userId,
                        claimId: `CLM-${Math.floor(100000 + Math.random() * 900000)}`,
                        createdBy: id

                    });
                    const result = await claim.save();

                    // // check this user is in vendor customer list or not
                    // const customerRecord = await CustomerOfVendor.findOne({
                    //     vendorId: stockDetails.requestedBy,
                    //     customerId: data.userId,
                    // });

                    // if (!customerRecord) {
                    //     await CustomerOfVendor.create({
                    //         vendorId: stockDetails.requestedBy,
                    //         customerId: data.userId,
                    //         typeOfCustomer: "normal"
                    //     });
                    // }

                    resolve(result);

                }

            } catch (error: any) {

                reject(error.message)
            }
        })
    },








}