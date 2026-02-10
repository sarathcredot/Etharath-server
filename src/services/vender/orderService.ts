

import { Order } from "../../models/order"
import { OrderType } from "../../types/order"
import { Product, ProductStockVender } from "../../models/product"
import { GetallArrgu, } from "../../types/product"
import { AgentKnowStatus, USER_ROLES, VERIFY_STATUS } from "../../utils/constants"
import mongoose from "mongoose";
import { IcreateOrder } from "../salesAgent/orderService"
import { TemporaryUser } from "../../models/temporaryUser"
import { CustomerOfVendor } from "../../models/customerOfVendor"
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers"
import { get } from "http"





export const vendorOrderService = {

    // getAllMyOrders: (userId: any, { search, status, page, limit }: GetallArrgu) => {

    //     return new Promise(async (resolve, reject) => {


    //         try {
    //             console.log("user id", userId)

    //             let query: any = { vendorId: new mongoose.Types.ObjectId(userId) }

    //             if (search) {
    //                 query.$or = [
    //                     { orderId: { $regex: search, $options: 'i' } },
    //                 ];
    //             }

    //             if (status) {
    //                 query.status = status
    //             }

    //             const skip = (page - 1) * limit;

    //             const [orders, total] = await Promise.all([
    //                 Order.aggregate([
    //                     {
    //                         $match: query
    //                     },



    //                     {
    //                         $lookup: {
    //                             from: "productstockvenders",
    //                             localField: "stockIdByVendor",
    //                             foreignField: "_id",
    //                             as: "stockDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$stockDetails"
    //                     },

    //                     {
    //                         $lookup: {
    //                             from: "products",
    //                             localField: "stockDetails.productId",
    //                             foreignField: "_id",
    //                             as: "productDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$productDetails"
    //                     },


    //                     {
    //                         $lookup: {
    //                             from: "users",
    //                             localField: "userId",
    //                             foreignField: "_id",
    //                             as: "userDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$userDetails"
    //                     },

    //                     {
    //                         $lookup: {
    //                             from: "brands",
    //                             localField: "productDetails.brand",
    //                             foreignField: "_id",
    //                             as: "brandDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$brandDetails"
    //                     },



    //                     {
    //                         $sort: { createdAt: -1 }
    //                     },
    //                     {
    //                         $skip: skip
    //                     },
    //                     {
    //                         $limit: limit
    //                     }
    //                 ]),
    //                 Order.countDocuments(query)
    //             ]);




    //             resolve({

    //                 result: orders,
    //                 total,
    //                 currentPage: page,
    //                 totalPages: Math.ceil(total / limit),
    //                 message: "Orders fetched successfully",

    //             });



    //         } catch (error: any) {

    //             reject(error.message)

    //         }
    //     })

    // },

    getAllMyOrders: (userData: any, { search, status, page, limit, startDate, endDate }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {

                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }

                const baseMatch: any = {
                    vendorId: new mongoose.Types.ObjectId(String(id)),
                    isDelated: { $ne: true }
                };

                // chekc this api access vendor employee and find his allow warehouse orders only 

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE && userData?.allowWareHouse?.length !== 0) {
                    baseMatch.warehouseId = {
                        $in: (userData?.allowWareHouse || []).map(
                            (wid: any) => new mongoose.Types.ObjectId(String(wid))
                        ),
                    };
                }

                if (status) baseMatch.status = status;

                if (startDate) {

                    baseMatch.createdAt = { $gte: new Date(startDate) };
                }

                if (endDate) {

                    baseMatch.createdAt = { $lte: new Date(endDate) };
                }

                const skip = (page - 1) * limit;

                // Base pipeline
                const pipeline: any[] = [
                    { $match: baseMatch },

                    // Product details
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
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: "$productDetails" },

                    // User (customer) details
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

                    // Brand details
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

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
                ];


                // Multi-field search
                if (search) {
                    pipeline.push({
                        $match: {
                            $or: [
                                { orderId: { $regex: search, $options: "i" } },
                                { "productDetails.productName": { $regex: search, $options: "i" } },
                                { "userDetails.userName": { $regex: search, $options: "i" } }, // adjust if needed
                            ],
                        },
                    });
                }

                // Sort + paginate
                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: limit },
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
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Orders fetched successfully",
                });
            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    getOrderById: (orderId: any) => {
        return new Promise(async (resolve, reject) => {
            try {
                const order = await Order.aggregate([

                    {
                        $match: { _id: new mongoose.Types.ObjectId(orderId) }
                    },


                    {
                        $lookup: {
                            from: "productstockvenders",
                            localField: "stockIdByVendor",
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

                    // User (customer) details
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

                ])
                if (!order) {
                    throw new Error("Order not found");
                }
                resolve(order[0]);
            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    // get all orders sort by not request claim

    getAllOrdersByNotClaimRequest: (userData: any,) => {

        return new Promise(async (resolve, reject) => {

            try {

                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }

                // base match

                const query: any = {
                    vendorId: new mongoose.Types.ObjectId(id),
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

                console.log({ orders })

                resolve(orders)

            } catch (error: any) {

                reject(error.message);
            }

        })
    },




    updateOrderStatus: (orderId: any, data: { status: string, assignedTo: string, price: any, paymentMethod: string, discount: number, note: string }) => {
        return new Promise(async (resolve, reject) => {
            try {


                const orderData = await Order.findById(orderId);

                if (!orderData) {
                    throw new Error("Order not found");
                }

                const updateFields: any = {
                    status: data.status,
                    paymentMethod: data.paymentMethod,
                    assignedToSalesAgent: data.assignedTo,
                    assignedDate: new Date(),
                    agentNote: data.note,
                    agentStatus: AgentKnowStatus.DUPDATED
                };


                // if (status === "in-progress") {

                //     if (!assignedTo) {
                //         throw new Error("Assigned to sales agent is required for in-progress status");
                //     }

                //     updateFields.assignedToSalesAgent = assignedTo;
                //     updateFields.assignedDate = new Date();
                // }
                let totalPrice = orderData?.totalPrice || 0;

                // discount logic
                if (data.discount !== undefined && data.discount !== orderData?.discount) {
                    if (data.discount < 0 || data.discount > 100) {
                        throw new Error("Invalid discount value");
                    }
                    if (orderData.isDiscounted) {
                        totalPrice = orderData?.quantity * orderData.price
                    }
                    const discountAmount = (totalPrice * data.discount) / 100;
                    totalPrice = Number((totalPrice - discountAmount).toFixed(2));

                    updateFields.isDiscounted = true;
                    updateFields.discount = data.discount;
                }

                updateFields.totalPrice = totalPrice;

                if (updateFields.status === "delivered") {
                    updateFields.deliveryDate = new Date();
                }

                if (updateFields.status === "cancelled") {
                    updateFields.cancelledDate = new Date();
                }

                if (updateFields.status === "rejected") {
                    updateFields.rejectedDate = new Date();
                }



                const updatedOrder = await Order.findByIdAndUpdate(
                    orderId,
                    { $set: updateFields },
                    { new: true }
                );
                if (!updatedOrder) {
                    throw new Error("Order not found");
                }
                resolve(updatedOrder);

            } catch (error: any) {
                console.log(error)
                reject(error.message);

            }
        });
    },

    updateOrderPrice: (orderId: any, newPrice: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                if (newPrice <= 0) {
                    throw new Error("Invalid price")
                }

                const orderRecord = await Order.findById(orderId)

                if (!orderRecord) {
                    throw new Error("Order not found")
                }

                orderRecord.price = newPrice
                orderRecord.totalPrice = newPrice * orderRecord.quantity

                await orderRecord.save()

                resolve(orderRecord)

            } catch (error: any) {

                reject(error.message);
            }
        }
        )
    },

    addDiscountinOrder: (orderId: any, discount: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                if (discount < 0 || discount > 100) {
                    throw new Error("Invalid discount value")
                }

                const orderRecord = await Order.findById(orderId)

                if (!orderRecord) {
                    throw new Error("Order not found")
                }

                const discountAmount = (orderRecord.totalPrice * discount) / 100;
                const newPrice = orderRecord.totalPrice - discountAmount;

                orderRecord.totalPrice = Number(newPrice.toFixed(2));
                orderRecord.isDiscounted = true;
                orderRecord.discount = discount;

                await orderRecord.save();

                resolve(orderRecord)

            } catch (error: any) {

                reject(error.message);
            }
        }
        )
    },

    deleteOrderById: (orderId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const orderRecord = await Order.findById(orderId)

                if (!orderRecord) {

                    throw new Error("Order not found")
                }

                orderRecord.isDeleted = true
                orderRecord.deletedDate = new Date()

                await orderRecord.save()

                resolve(orderRecord)

            } catch (error: any) {

                reject(error.message);
            }
        })
    },

    // create order

    createOrder: async (userData: any, data: IcreateOrder) => {

        return new Promise(async (resolve, reject) => {

            try {

                let id

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    id = userData?.vendorId
                } else {

                    id = userData?._id
                }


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
                        createdBy: id
                    })

                    const tempUserResult = await tempUser.save()

                    data.userId = new mongoose.Types.ObjectId(tempUserResult._id)

                    // await CustomerOfVendor.create({
                    //     vendorId: stock.requestedBy,
                    //     customerId: userId,
                    //     typweOfCustomer: "normal"
                    // });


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

                    // assign sales agent if user exist

                    let salesAgent: any

                    if (data.userExist) {
                        const agent = await AgentAssignedUsers.findOne({
                            "assignedUsers.userId": data.userId
                        });

                        if (agent) {
                            salesAgent = agent.salesAgentId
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
                        assignedToSalesAgent: salesAgent ? salesAgent : null,
                        agentStatus: AgentKnowStatus.ASSIGNED,
                        assignedDate: new Date(),
                        createdBy: id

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





}