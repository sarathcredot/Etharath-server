
import { User } from "../../models/user"
import { Order } from "../../models/order"
import { Claim } from "../../models/claim"
import { USER_ROLES } from "../../utils/constants"
import { UserReqType } from "../../types/userTypes"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose"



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


    }


}

