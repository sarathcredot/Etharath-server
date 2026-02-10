
import { Order } from "../../models/order"
import { OrderType } from "../../types/order"
import { Product, ProductStockVender } from "../../models/product"
import { GetallArrgu } from "../../types/product"
import mongoose from "mongoose"
import { CartModel } from "../../models/cart"
import { CustomerOfVendor } from "../../models/customerOfVendor"
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers"
import { AgentKnowStatus } from "../../utils/constants"
import { ProductOffer } from "../../models/productOffer"





export const retailerOrderService = {

    // placeOrder: (userId: any, data: any) => {

    //     console.log(data)

    //     return new Promise(async (resolve, reject) => {

    //         try {



    //             for (let item of data) {

    //                 const orderStokDetails: any = await ProductStockVender.findById({ _id: item?.stockId })
    //                 const productDetails = await Product.findById({ _id: orderStokDetails.productId })



    //                 if (!orderStokDetails || !productDetails) {
    //                     throw new Error("Stock details not found")
    //                 }
    //                 if (orderStokDetails.isSuspend
    //                     || orderStokDetails.status !== "Available"
    //                     || productDetails.isSuspend
    //                     || productDetails.isVerified !== "approved"
    //                 ) {
    //                     throw new Error("you cannot place order for this stock")
    //                 }


    //                 const warehouse = orderStokDetails.availableWarehouses.find((wh: any) => wh.warehouseId.toString() === item.warehouseId.toString());


    //                 if (warehouse.stock < item?.quantity || item?.quantity <= 0) {

    //                     throw new Error(`only ${warehouse.stock} stocks are available`)

    //                 }


    //                 const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;


    //                 // find stock price , check is this user a loyal customer for this vendor

    //                 const customerRecord: any = await CustomerOfVendor.findOne({
    //                     vendorId: orderStokDetails.requestedBy,
    //                     customerId: userId,

    //                 });

    //                 let finalPrice

    //                 if (customerRecord && customerRecord.typeOfCustomer === "loyal") {

    //                     finalPrice = orderStokDetails.price_loyal_customer

    //                 } else {

    //                     finalPrice = orderStokDetails.price_normal_customer
    //                 }

    //                 // add this user to vendor customer list if not exist

    //                 if (!customerRecord) {

    //                     const newCustomer = new CustomerOfVendor({
    //                         vendorId: orderStokDetails.requestedBy,
    //                         customerId: userId,
    //                         typeOfCustomer: "normal"
    //                     })

    //                     await newCustomer.save()
    //                 }



    //                 const final = new Order({
    //                     orderId: orderId,
    //                     userId: userId,
    //                     stockIdByVendor: orderStokDetails._id,
    //                     vendorId: orderStokDetails.requestedBy,
    //                     quantity: item.quantity,
    //                     price: finalPrice,
    //                     warehouseId: item.warehouseId,
    //                     totalPrice: item.quantity * finalPrice,
    //                     status: "pending",

    //                     paymentStatus: "unpaid",
    //                     warranty_type: orderStokDetails.warranty_type,
    //                     warrantyPeriod: orderStokDetails.warrantyPeriod
    //                 })
    //                 const orderResult: any = await final.save()


    //                 // remove stock in user cart

    //                 await CartModel.findOneAndUpdate({ userId: userId },

    //                     { $pull: { products: { stockId: item?.stockId } } },
    //                     { new: true }
    //                 )

    //                 // update stock

    //                 orderStokDetails.availableWarehouses = orderStokDetails.availableWarehouses.map((wh: any) => {

    //                     if (wh.warehouseId.toString() === item.warehouseId.toString()) {

    //                         return {
    //                             ...wh,
    //                             stock: wh.stock - item.quantity
    //                         }
    //                     }
    //                     return wh
    //                 })


    //                 // update sales count

    //                 orderStokDetails.soldCount = orderStokDetails.soldCount + item?.quantity

    //                 await orderStokDetails.save()

    //                 // check is this user assign a sales agent 

    //                 const existing = await AgentAssignedUsers.findOne({
    //                     "assignedUsers.userId": userId
    //                 });

    //                 if (existing) {
    //                     const salesAgentId = existing.salesAgentId;
    //                     // order assigned sales agent
    //                     orderResult.assignedToSalesAgent = salesAgentId;
    //                     orderResult.agentStatus = AgentKnowStatus.ASSIGNED
    //                     await orderResult.save();
    //                 }
    //             }

    //             resolve({})

    //         } catch (error: any) {

    //             reject(error.message)
    //         }
    //     })
    // },

    // getAllMyOrders: (userId: any, { search, status, limit, page }: GetallArrgu) => {


    //     return new Promise(async (resolve, reject) => {

    //         try {


    //              let baseMatch: any = {
    //                 userId: new mongoose.Types.ObjectId(String(userId)),
    //             };

    //             if (status) {
    //                 baseMatch.status = status;
    //             }

    //             let query: any = { userId: new mongoose.Types.ObjectId(userId) }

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
    //                             from: "productstocksvenders",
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
    //                             from: "users",
    //                             localField: "vendorId",
    //                             foreignField: "_id",
    //                             as: "vendorDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$vendorDetails"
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


    placeOrder: async (userId: any, items: any[]) => {

        return new Promise(async (resolve, reject) => {

            try {
                for (const item of items) {

                    /* 1️⃣ Fetch stock */
                    const stock: any = await ProductStockVender.findById(item.stockId);
                    if (!stock) throw new Error("Stock not found");

                    /* 2️⃣ Fetch product */
                    const product: any = await Product.findById(stock.productId);
                    if (!product) throw new Error("Product not found");

                    /* 3️⃣ Validations */
                    if (
                        stock.isSuspend ||
                        stock.status !== "Available" ||
                        product.isSuspend ||
                        product.isVerified !== "approved"
                    ) {
                        throw new Error("You cannot place order for this product");
                    }

                    /* 4️⃣ Warehouse validation */
                    const warehouse: any = stock.availableWarehouses.find(
                        (wh: any) => wh.warehouseId.toString() === item.warehouseId.toString()
                    );

                    if (!warehouse) throw new Error("Warehouse not found");

                    /* 5️⃣ Customer type (PER VENDOR) */
                    const customerRecord: any = await CustomerOfVendor.findOne({
                        vendorId: stock.requestedBy,
                        customerId: userId
                    });

                    const customerType =
                        customerRecord?.typweOfCustomer === "loyal" ? "loyal" : "normal";

                    /* 6️⃣ Base price */
                    let basePrice =
                        customerType === "loyal"
                            ? stock.price_loyal_customer
                            : stock.price_normal_customer;

                    /* 7️⃣ Offer calculation */
                    let finalPrice = basePrice;
                    let freeQuantity = 0;

                    if (stock.ProductOffer) {
                        const offer: any = await ProductOffer.findById(stock.ProductOffer);

                        if (offer && offer.status && !offer.deleted) {

                            // Percentage
                            if (offer.offerType === "percentage") {
                                finalPrice =
                                    basePrice - (basePrice * offer.discountValue) / 100;
                            }

                            // Flat
                            if (offer.offerType === "flat") {
                                finalPrice = Math.max(basePrice - offer.discountValue, 0);
                            }

                            // Buy-Get
                            if (offer.offerType === "buy-get") {
                                freeQuantity =
                                    Math.floor(item.quantity / offer.buyQuantity) *
                                    offer.getQuantity;
                            }
                        }
                    }

                    /* 8️⃣ Total stock required */
                    const totalStockNeeded = item.quantity + freeQuantity;

                    if (warehouse.stock < totalStockNeeded || item.quantity <= 0) {
                        throw new Error(
                            `Only ${warehouse.stock} stocks available (need ${totalStockNeeded})`
                        );
                    }

                    /* 9️⃣ Create order */
                    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

                    const order = new Order({
                        orderId,
                        userId,
                        vendorId: stock.requestedBy,
                        stockIdByVendor: stock._id,
                        warehouseId: item.warehouseId,
                        quantity: totalStockNeeded,
                        freeQuantity,
                        price: finalPrice,
                        totalPrice: finalPrice * item.quantity,
                        status: "pending",
                        paymentStatus: "unpaid",
                        warranty_type: stock.warranty_type,
                        warrantyPeriod: stock.warrantyPeriod
                    });

                    const orderResult: any = await order.save();

                    /* 🔟 Auto-add customer as normal if not exists */
                    if (!customerRecord) {
                        await CustomerOfVendor.create({
                            vendorId: stock.requestedBy,
                            customerId: userId,
                            typeOfCustomer: "normal"
                        });
                    }

                    /* 1️⃣1️⃣ Remove from cart */
                    await CartModel.findOneAndUpdate(
                        { userId },
                        { $pull: { products: { stockId: item.stockId } } }
                    );

                    /* 1️⃣2️⃣ Deduct stock */
                    stock.availableWarehouses = stock.availableWarehouses.map((wh: any) =>
                        wh.warehouseId.toString() === item.warehouseId.toString()
                            ? { ...wh, stock: wh.stock - totalStockNeeded }
                            : wh
                    );

                    stock.soldCount += totalStockNeeded;
                    await stock.save();

                    /* 1️⃣3️⃣ Assign sales agent */
                    const agent = await AgentAssignedUsers.findOne({
                        "assignedUsers.userId": userId
                    });

                    if (agent) {
                        orderResult.assignedToSalesAgent = agent.salesAgentId;
                        orderResult.agentStatus = AgentKnowStatus.ASSIGNED;
                        orderResult.assignedDate = new Date()
                        await orderResult.save();
                    }
                }

                resolve({})

                // return { success: true };

            } catch (error: any) {

                reject(error.message)
                // throw new Error(error.message);

            }
        })
    },







    getAllMyOrders: (userId: any, { search, status, limit, page, startDate, endDate }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                const baseMatch: any = {
                    userId: new mongoose.Types.ObjectId(String(userId)),
                };

                if (status) {
                    baseMatch.status = status;
                }

                if (startDate) {

                    baseMatch.createdAt = { $gte: new Date(startDate) };
                }

                if (endDate) {

                    baseMatch.createdAt = { $lte: new Date(endDate) };
                }



                const skip = (page - 1) * limit;

                // Common pipeline for data + count
                const pipeline: any[] = [
                    { $match: baseMatch },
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
                            as: "kycDetails",
                        },
                    },
                    { $unwind: "$kycDetails" },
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
                ];

                // Optional search stage
                if (search) {
                    pipeline.push({
                        $match: {
                            $or: [
                                { orderId: { $regex: search, $options: "i" } },
                                { "productDetails.productName": { $regex: search, $options: "i" } },
                                { "vendorDetails.userName": { $regex: search, $options: "i" } }, // <-- confirm field
                            ],
                        },
                    });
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
                        $unwind: "$products"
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


                ]);

                if (!order) {
                    throw new Error("Order not found");
                }

                resolve(order[0]);
            } catch (error: any) {
                reject(error.message);
            }
        });
    },



    cancelMyOrderById: (orderId: any) => {
        return new Promise(async (resolve, reject) => {
            try {
                const order = await Order.findOneAndUpdate(
                    { orderId: orderId },
                    { status: "cancelled" },
                    { new: true }
                );
                console.log({ order })
                if (!order) {
                    throw new Error("Order not found");
                }

                // update stock back

                // await ProductStockVender.findByIdAndUpdate(
                //     order.stockIdByVendor,
                //     { $inc: { stock: Number(order.quantity) } }, // convert to number
                //     { new: true }
                // );
                const product = await ProductStockVender.findById(order.stockIdByVendor);

                if (!product) throw new Error("Product not found");

                // convert stock and quantity to numbers
                const newStock = Number(product.stock) + Number(order.quantity);

                product.stock = newStock.toString(); // keep it as string
                await product.save();

                resolve(order);

            } catch (error: any) {

                reject(error.message);
                console.log(error)


            }
        });
    }


}