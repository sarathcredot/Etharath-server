
import mongoose from "mongoose"
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers"
import { GetallArrgu } from "../../types/product"
import { get } from "http"
import { User } from "../../models/user"
import { Order } from "../../models/order"
import { Claim } from "../../models/claim"





export const customerService = {


    getAllCustomers: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {


                const query: any = { salesAgentId: new mongoose.Types.ObjectId(userId) }

                const search = data?.search?.trim();



                const pipeline: any[] = [
                    { $match: query },
                    { $unwind: "$assignedUsers" },
                    {
                        $lookup: {
                            from: "users",
                            localField: "assignedUsers.userId",
                            foreignField: "_id",
                            as: "customerDetails"
                        }
                    },
                    {
                        $lookup: {
                            from: "temporaryusers",
                            localField: "assignedUsers.userId",
                            foreignField: "_id",
                            as: "tempCustomerDetails",
                        }
                    },

                    {
                        $addFields: {
                            customerDetails: {
                                $cond: {
                                    if: { $gt: [{ $size: "$customerDetails" }, 0] },
                                    then: { $arrayElemAt: ["$customerDetails", 0] },
                                    else: { $arrayElemAt: ["$tempCustomerDetails", 0] }
                                }
                            }
                        }
                    },
                    ...(search
                        ? [
                            {
                                $match: {
                                    "customerDetails.userName": {
                                        $regex: search,
                                        $options: "i"
                                    }
                                }
                            }
                        ]
                        : []),

                    // { $unwind: { path: "$customerDetails", preserveNullAndEmptyArrays: true } },


                    {
                        $lookup: {
                            from: "kycs",
                            localField: "customerDetails._id",
                            foreignField: "createdBy",
                            as: "kycDetails"
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $project: {
                            userId: "$customerDetails._id",
                            name: "$customerDetails.userName",
                            location: { $ifNull: ["$kycDetails.shop_location", "$customerDetails.location"] },
                            shop_photo: { $ifNull: ["$kycDetails.shop_photo_logo", ""] },
                            logo: { $ifNull: ["$customerDetails.imgUrl", ""] }

                        }
                    }


                ]


                const dataPipeline = [
                    ...pipeline,
                    { $sort: { name: 1 } },
                    { $skip: (data.page - 1) * data.limit },
                    { $limit: data.limit }
                ]

                // Count total matching docs
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" }
                ]

                const [results, countResult] = await Promise.all([
                    AgentAssignedUsers.aggregate(dataPipeline),
                    AgentAssignedUsers.aggregate(countPipeline)
                ])

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: results,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Customers fetched successfully"
                });









                resolve(results)


            } catch (error: any) {

                reject(error)
            }
        })
    },

    getCustomerDetails: (userId: any, customerId: any) => {

        return new Promise(async (resolve, reject) => {
            try {


                // cutomer details

                const customerDetails = await User.aggregate([

                    {
                        $match: { _id: new mongoose.Types.ObjectId(customerId) }
                    },

                    {
                        $unionWith: {
                            coll: "tempusers",
                            pipeline: [
                                { $match: { _id: new mongoose.Types.ObjectId(customerId) } }
                            ]
                        }
                    },

                    {
                        $lookup: {
                            from: "kycs",
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$kycDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $lookup: {
                            from: "priorities",
                            localField: "_id",
                            foreignField: "userId",
                            as: "priorityDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$priorityDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    {
                        $project: {
                            userId: "$_id",
                            name: "$userName",
                            location: { $ifNull: ["$kycDetails.shop_location", "$location"] },
                            shop_photo: { $ifNull: ["$kycDetails.shop_photo_logo", ""] },
                            logo: { $ifNull: ["$imgUrl", ""] },
                            since: "$createdAt",
                            bussines_hours: { $ifNull: ["$kycDetails.business_hours", ""] },
                            payment_method: { $ifNull: ["$priorityDetails.paymentMethod", ""] },




                        }
                    }

                ])

                // find order and claim counts

                const orderCounts = await Order.countDocuments({ userId: new mongoose.Types.ObjectId(customerId) })
                const claimCounts = await Claim.countDocuments({ userId: new mongoose.Types.ObjectId(customerId) })


                resolve({
                    customerDetails: customerDetails[0],
                    orderCounts: orderCounts || 0,
                    claimCounts: claimCounts || 0
                })


            } catch (error: any) {


                reject(error.message)
            }
        })
    },

    getCustomerOrderAndClaims: (userId: any, type: string, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {

                const query: any = {
                    userId: new mongoose.Types.ObjectId(userId)
                }

                if (data.status && data.status !== "all") {
                    query.status = data.status
                }

                const skip = (data.page - 1) * data.limit;

                if (type === "order") {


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


                } else if (type === "claim") {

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


                }

            } catch (error: any) {


                reject(error.message)
            }
        })
    }

}