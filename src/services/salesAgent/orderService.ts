

import { get } from "http"
import { Order } from "../../models/order"
import { OrderType } from "../../types/order"
import { User } from "../../models/user"
import { GetallArrgu } from "../../types/product"
import mongoose, { AnyBulkWriteOperation, ObjectId } from "mongoose"
import { Product, ProductStockVender } from "../../models/product"
import { TemporaryUser } from "../../models/temporaryUser"
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers"
import { CustomerOfVendor } from "../../models/customerOfVendor"
import { AgentKnowStatus } from "../../utils/constants"




export type IcreateOrder = {

    product: [
        {
            productId: mongoose.Types.ObjectId,
            warehouseId: mongoose.Types.ObjectId,
            quantity: number
        },
    ],
    userExist: boolean,
    userId?: mongoose.Types.ObjectId,
    userDetails: {
        userName: string,
        phoneNumber: string,
        email?: string,
        address: string,
        location: string
    }
}


export const salesAgentOrderService = {


    getAllOrdersByLocation: (salesAgentId: any, { limit, page, search }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {



                const salesAgentDetails: any = await User.findById(salesAgentId)

                const query: any = {
                    vendorId: new mongoose.Types.ObjectId(salesAgentDetails.salesAgentOwner),
                    isDelated: { $ne: true },

                }



                const skip = (page - 1) * limit;

                if (search) {
                    query.$or = [
                        { orderId: { $regex: search, $options: 'i' } },
                    ];
                }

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
                        $match: {
                            // "kycDetails.shop_location": salesAgentDetails?.location || null,
                            // assignedToSalesAgent: { $exists: false }
                            $or: [
                                { assignedToSalesAgent: { $exists: false } },
                                { assignedToSalesAgent: null }
                            ]
                        }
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
                    { $limit: limit },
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
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Orders fetched successfully",
                });


            } catch (error: any) {

                reject(error.message)
            }
        })


    },

    getAllOrdersByNotClaimRequest: (salesAgentId: any,) => {

        return new Promise(async (resolve, reject) => {

            try {

                const salesAgentDetails: any = await User.findById(salesAgentId)

                // base match

                const query: any = {
                    vendorId: new mongoose.Types.ObjectId(salesAgentDetails?.salesAgentOwner),
                    isDelated: { $ne: true },
                    status: { $in: ["delivered"] },
                }

                const orders = await Order.aggregate([

                    {
                        $match: query
                    },

                    {
                        $lookup: {
                            from: "claims",
                            localField: "_id",
                            foreignField: "orderId",
                            as: "claimDetails"
                        }
                    },

                    {
                        $match: {
                            $or: [
                                { claimDetails: { $eq: [] } },
                                { "claimDetails.status": { $in: ["completed", "rejected"] } }
                            ]
                        }
                    }

                ])

                resolve(orders)

            } catch (error: any) {

                reject(error.message);
            }

        })
    },

    orderSelfAssigned: (salesAgentId: any, orderId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const orderDetails = await Order.findById(orderId)

                if (!orderDetails) {

                    throw new Error("This order not found")
                }

                // check this order already assigned a agent

                if (orderDetails.assignedToSalesAgent) {

                    throw new Error("This order already assigned to a agent")
                }

                orderDetails.assignedToSalesAgent = salesAgentId
                orderDetails.assignedDate = new Date()
                orderDetails.agentStatus = AgentKnowStatus.DUPDATED

                const result = await orderDetails.save()


                // check this user already assigned a agent 

                const existing = await AgentAssignedUsers.findOne({
                    "assignedUsers.userId": orderDetails?.userId
                });

                if (!existing) {

                    // this order by user add to sales agent preference

                    let agentUsersRecord = await AgentAssignedUsers.findOne({ salesAgentId: salesAgentId });

                    if (!agentUsersRecord) {
                        // Create new record if not exists
                        agentUsersRecord = new AgentAssignedUsers({
                            salesAgentId: salesAgentId,
                            assignedUsers: [{
                                userId: orderDetails?.userId
                            }]
                        });
                        await agentUsersRecord.save();

                    } else {

                        //  Check if this user is already assigned
                        const alreadyAssigned = agentUsersRecord.assignedUsers.some(
                            (assigned: any) => assigned.userId.toString() === orderDetails?.userId.toString()
                        );

                        //  Add user if not already assigned
                        if (!alreadyAssigned) {
                            agentUsersRecord.assignedUsers.push({ userId: orderDetails?.userId });
                            await agentUsersRecord.save();
                        }

                    }

                }

                resolve(result)


            } catch (error: any) {

                reject(error.message)
            }
        })

    },



    orderSelfDrop: async (salesAgentId: any, orderId: any) => {

        return new Promise(async (resolve, reject) => {


            try {

                const result = await Order.findOneAndUpdate({ _id: orderId, assignedToSalesAgent: salesAgentId },
                    {
                        $set: {
                            assignedToSalesAgent: null,
                            assignedDate: null,
                            agentStatus: AgentKnowStatus.NEW

                        }
                    },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("Server Error")
                }

                // // remove this order by user sales agent preference

                // await AgentAssignedUsers.updateOne({ salesAgentId },
                //     {
                //         $pull: { assignedUsers: { userId: result?.userId } }
                //     }
                // )

                resolve({})

            } catch (error: any) {

                reject(error.message)

            }

        })

    },

    getAllMyAssignedOrders: (salesAgentId: any, { search, status, page, limit }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                let query: any = {
                    assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId),
                }

                if (status) {

                    query.status = status

                } else {

                    query.status = { $in: ["pending", "in-progress"] }
                }

                if (search) {
                    query.$or = [
                        { orderId: { $regex: search, $options: 'i' } },
                    ];
                }

                const skip = (page - 1) * limit;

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
                    { $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "vendorId",
                            foreignField: "createdBy",
                            as: "vendorDetails",
                        },
                    },
                    { $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },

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
                    { $limit: limit },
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
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Orders fetched successfully",
                });





            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllMyAssignedOrdersHistory: (salesAgentId: any, { search, status, page, limit }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                let query: any = {
                    assignedToSalesAgent: new mongoose.Types.ObjectId(salesAgentId),

                }

                if (status) {

                    query.status = status

                } else {

                    query.status = { $in: ["delivered", "cancelled", "deleted", "rejected"] }

                }

                if (search) {
                    query.$or = [
                        { orderId: { $regex: search, $options: 'i' } },
                    ];
                }

                const skip = (page - 1) * limit;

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
                    { $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "vendorId",
                            foreignField: "createdBy",
                            as: "vendorDetails",
                        },
                    },
                    { $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },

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
                    { $limit: limit },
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
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Orders fetched successfully",
                });





            } catch (error: any) {

                reject(error.message)
            }
        })
    },



    getOrderById: (orderId: any) => {

        return new Promise(async (resolve, reject) => {
            try {

                const query = { _id: new mongoose.Types.ObjectId(orderId) };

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


                ];


                const orderDetails = await Order.aggregate(pipeline);

                resolve(orderDetails[0]);

            } catch (error: any) {
                reject(error.message);
            }
        });


    },

    updateOrderDetails: (orderId: any, data: { status: string, price: any, paymentMethod: string, discount: number, note: string }) => {
        return new Promise(async (resolve, reject) => {
            try {


                const orderData = await Order.findById(orderId);

                if (!orderData) {
                    throw new Error("Order not found");
                }

                const updateFields: any = {
                    status: data.status,
                    paymentMethod: data.paymentMethod,
                    agentNote: data.note,
                    agentStatus: AgentKnowStatus.DUPDATED
                };

                // base price
                // let totalPrice: any = data.price ?? orderData.totalPrice;
                let totalPrice: any

                if (data.price) {
                    updateFields.price = data.price
                    totalPrice = orderData?.quantity * data.price

                } else {

                    totalPrice = orderData.totalPrice
                }

                // discount logic
                if (data.discount !== undefined) {
                    if (data.discount < 0 || data.discount > 100) {
                        throw new Error("Invalid discount value");
                    }

                    const discountAmount = (totalPrice * data.discount) / 100;
                    totalPrice = Number((totalPrice - discountAmount).toFixed(2));

                    updateFields.isDiscounted = true;
                    updateFields.discount = data.discount;
                }

                updateFields.totalPrice = totalPrice;

                const updatedOrder = await Order.findByIdAndUpdate(
                    orderId,
                    { $set: updateFields },
                    { new: true }
                );

                if (!updatedOrder) {
                    throw new Error("Order not found");
                }

                resolve(updatedOrder);






                // const orderData = await Order.findById(orderId)

                // if (!orderData) {

                //     throw new Error("Order not found")
                // }

                // const updateFields: any = {
                //     status: data.status,
                //     totalPrice: data.price,
                //     paymentMethod: data.paymentMethod,
                //     agentNote: data.note
                // };

                // if (data.discount) {
                //     if (data.discount < 0 || data.discount > 100) {
                //         throw new Error("Invalid discount value")
                //     } else {

                //         const discountAmount = (updateFields.totalPrice * data.discount) / 100;
                //         const newPrice = updateFields.totalPrice - discountAmount;

                //         updateFields.totalPrice = Number(newPrice.toFixed(2));
                //         updateFields.isDiscounted = true;
                //         updateFields.discount = data.discount;

                //     }
                // }

                // const updatedOrder = await orderData.updateOne({ ...updateFields })

                // if (!updatedOrder) {
                //     throw new Error("Order not found");
                // }
                // resolve(updatedOrder);



            } catch (error: any) {

                reject(error.message);

            }
        });
    },




    // create order

    createOrder: async (salesAgentId: any, data: IcreateOrder) => {

        return new Promise(async (resolve, reject) => {

            try {

                if (data.userExist && !data.userId) {

                    throw new Error("Select user for placing order")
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



                for (let item of data.product) {

                    const orderStokDetails: any = await ProductStockVender.findById({ _id: item?.productId })

                    const productDetails = await Product.findById({ _id: orderStokDetails.productId })



                    if (!orderStokDetails || !productDetails) {
                        throw new Error("Stock details not found")
                    }
                    if (orderStokDetails.isSuspend
                        || orderStokDetails.status !== "Available"
                        || productDetails.isSuspend
                        || productDetails.isVerified !== "approved"
                    ) {
                        throw new Error("you cannot place order for this stock")
                    }


                    const warehouse = orderStokDetails.availableWarehouses.find((wh: any) => wh.warehouseId.toString() === item.warehouseId.toString());


                    if (warehouse.stock < item?.quantity || item?.quantity <= 0) {

                        throw new Error(`only ${warehouse.stock} stocks are available`)
                    }

                    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

                    let totalPrice
                    let price

                    if (!data.userExist) {

                        totalPrice = item.quantity * orderStokDetails?.price_normal_customer
                        price = orderStokDetails?.price_normal_customer

                    } else {

                        // chekc is  this user this product vendor loyal coustomer or not

                        const customerRecord: any = await CustomerOfVendor.findOne({
                            vendorId: orderStokDetails.requestedBy,
                            customerId: data.userId,

                        });
                        if (customerRecord && customerRecord.typeOfCustomer === "loyal") {

                            totalPrice = item.quantity * orderStokDetails?.price_loyal_customer
                            price = orderStokDetails?.price_loyal_customer


                        } else {

                            totalPrice = item.quantity * orderStokDetails?.price_normal_customer
                            price = orderStokDetails?.price_normal_customer

                        }


                    }

                    const final = new Order({
                        orderId: orderId,
                        userId: data.userId,
                        stockIdByVendor: orderStokDetails._id,
                        vendorId: orderStokDetails.requestedBy,
                        quantity: item.quantity,
                        price: price,
                        warehouseId: item.warehouseId,
                        totalPrice: totalPrice,
                        status: "pending",
                        paymentStatus: "unpaid",
                        warranty_type: orderStokDetails.warranty_type,
                        warrantyPeriod: orderStokDetails.warrantyPeriod,
                        assignedToSalesAgent: salesAgentId,
                        agentStatus: AgentKnowStatus.ASSIGNED,
                        assignedDate: new Date(),
                        createdBy: salesAgentId

                    })

                    await final.save()

                    // check this user is in vendor customer list or not
                    const customerRecord = await CustomerOfVendor.findOne({
                        vendorId: orderStokDetails.requestedBy,
                        customerId: data.userId,
                    });

                    if (!customerRecord) {
                        await CustomerOfVendor.create({
                            vendorId: orderStokDetails.requestedBy,
                            customerId: data.userId,
                            typeOfCustomer: "normal"
                        });
                    }

                }

                resolve({})


            } catch (error: any) {

                reject(error.message)

            }
        })
    },

    getAllCreatedOrders: async (salesAgentId: any, { limit, page }: GetallArrgu) => {


        return new Promise(async (resolve, reject) => {

            try {


                const query = { createdBy: new mongoose.Types.ObjectId(salesAgentId) }


                const skip = (page - 1) * limit;


                const pipeline: any[] = [
                    { $match: query },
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
                    { $limit: limit },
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
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Orders fetched successfully",
                });



            } catch (error: any) {

                reject(error.message)
            }

        })

    }


}