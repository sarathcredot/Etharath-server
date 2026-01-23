
import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { Order } from "../../models/order"
import mongoose from "mongoose"
import { User } from "../../models/user"
import { USER_ROLES } from "../../utils/constants"
import { IWarehouse, Warehouse } from "../../models/warehouse"
import { Claim } from "../../models/claim"
import tr from "zod/v4/locales/tr.cjs"
import { CustomerOfVendor } from "../../models/customerOfVendor"


export const adminVendorServices = {


    getVendorAllStocks: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reejct) => {

            try {
                const query: any = { requestedBy: new mongoose.Types.ObjectId(userId) }

                const searchMatch =
                    data.search
                        ? {
                            $or: [
                                { "product.productName": { $regex: data.search, $options: "i" } },
                                { "product.width": { $regex: data.search, $options: "i" } },
                                { "product.height": { $regex: data.search, $options: "i" } },
                                { "product.size": { $regex: data.search, $options: "i" } },
                            ],
                        }
                        : {};

                if (data.status) {

                    query.isVerified = data.status
                }
                if (data.isSuspend) {

                    query.isSuspend = data.isSuspend
                }

                const skip = (data.page - 1) * data.limit;

                const [products, total] = await Promise.all([

                    ProductStockVender.aggregate([

                        {
                            $match: query
                        },

                        {
                            $lookup: {
                                from: "products",
                                localField: "productId",
                                foreignField: "_id",
                                as: "product"

                            }
                        },

                        {
                            $unwind: "$product"
                        },
                        {
                            $lookup: {
                                from: "brands",
                                localField: "product.brand",
                                foreignField: "_id",
                                as: "brand"

                            }
                        },
                        ...(data.search ? [{ $match: searchMatch }] : []),
                        {
                            $unwind: "$brand"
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

                    ProductStockVender.countDocuments(query)


                ])

                console.log("products = ", products)
                resolve({
                    result: products,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Products fetched successfully",
                });




            } catch (error: any) {

                reejct(error.message)
            }

        })
    },

    getVendorAllOrders: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { vendorId: new mongoose.Types.ObjectId(userId) }

                const skip = (data.page - 1) * data.limit;

                if (data.search) {

                    query.$or = [
                        { orderId: { $regex: data.search, $options: 'i' } },

                    ];
                }

                if (data?.status && data?.status !== "all") {

                    query.status = data?.status

                }

                const [orders, total, overview] = await Promise.all([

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
                    Order.aggregate([
                        {
                            $match: {
                                vendorId: new mongoose.Types.ObjectId(userId),
                            }
                        },
                        {
                            $facet: {
                                delivered: [
                                    { $match: { status: "delivered" } },
                                    { $count: "total" },
                                ],
                                pending: [
                                    { $match: { status: "pending" } },
                                    { $count: "total" },
                                ],
                                in_progress: [
                                    { $match: { status: "in-progress" } },
                                    { $count: "total" },
                                ],
                                cancelled: [
                                    { $match: { status: "cancelled" } },
                                    { $count: "total" },
                                ],
                            },
                        },
                    ])
                ])

                console.log(overview)

                resolve({
                    result: orders,
                    total,
                    count: overview[0],
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Order fetched successfully",
                });


            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getVendorUnderAllSalesAgent: (id: any, { search, limit, page, status }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { salesAgentOwner: new mongoose.Types.ObjectId(id), role: USER_ROLES.SALES_EXECUTIVE }

                if (search) {
                    query.$or = [
                        { userName: { $regex: search, $options: 'i' } },
                    ]
                }
                if (status && status !== "all") {
                    if (status === "active") {

                        query.isSuspend = false
                    } else {
                        query.isSuspend = true
                    }
                }


                const users = await User.find(query).skip((page - 1) * limit).limit(limit)

                const total = await User.countDocuments(query)

                resolve({
                    result: users,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "sales agents fetched successfully",
                })



            } catch (error: any) {

                reject(error.message)
            }

        })
    },

    getVendorUnderAllClaim: async (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {

                const query: any = {
                    vendorId: new mongoose.Types.ObjectId(userId)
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

                reject(error.message);
            }
        });
    },

    getVendorAllWarehouse: (userId: any, data: GetallArrgu) => {


        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { vendorId: new mongoose.Types.ObjectId(userId) }

                const skip = (data.page - 1) * data.limit;

                if (data.search) {

                    query.$or = [
                        { shop_name: { $regex: data.search, $options: 'i' } },

                    ];
                }

                if (data.status && data.status !== "all") {
                    if (data.status === "active") {

                        query.issuspended = false
                    } else {
                        query.issuspended = true
                    }
                }



                const [warehouse, total] = await Promise.all([

                    Warehouse.aggregate([
                        {
                            $match: query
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
                    Warehouse.countDocuments(query)
                ])



                resolve({
                    result: warehouse,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Warehouse fetched successfully",
                });




            } catch (error: any) {

                reject(error.message)

            }
        })
    },


    getWarehouseDetailsById: async (warehouseId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Warehouse.aggregate([
                    {
                        $match: { _id: new mongoose.Types.ObjectId(warehouseId) }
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
                        $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true }
                    },

                ])

                if (!result) {

                    throw new Error("Warehouse not found")
                }

                resolve(result[0])


            } catch (error: any) {

                reject(error.message)

            }


        })
    },

    createAWarehouse: async (vendorId: any, warehouseData: IWarehouse) => {

        return new Promise(async (resolve, reject) => {

            try {

                const warehouse = new Warehouse({ ...warehouseData, vendorId });
                const savedWarehouse: any = await warehouse.save();

                if (savedWarehouse) {

                    // attach this warehouse details in vendor all products

                    const vendorProducts = await ProductStockVender.find({ requestedBy: vendorId });

                    if (vendorProducts.length > 0) {

                        await Promise.all(
                            vendorProducts.map(async (product) => {
                                const alreadyExists = product.availableWarehouses.some(
                                    (w: any) => w.warehouseId.toString() === savedWarehouse._id.toString()
                                );
                                if (!alreadyExists) {
                                    product.availableWarehouses.push({
                                        warehouseId: savedWarehouse._id,
                                        stock: 0,
                                        status: false
                                    });
                                    await product.save();
                                }
                            })
                        );
                    }

                    resolve(savedWarehouse);
                } else {

                    throw new Error('Failed to create warehouse');

                }

            } catch (error: any) {

                reject(error.message);
            }
        })

    },

    updateWarehouseById: async (warehouseId: any, updateData: any) => {
        return new Promise(async (resolve, reject) => {
            try {

                console.log("up", updateData)

                const updatedWarehouse = await Warehouse.findByIdAndUpdate(warehouseId, {
                    $set: {
                        shop_photo_logo: updateData.shop_photo_logo,
                        shop_name: updateData.shop_name,
                        address: updateData.address,
                        location: updateData.location

                    }
                }, { new: true, upsert: true });

                if (!updatedWarehouse) {

                    throw new Error('Warehouse not found');
                }

                console.log("upda w", updatedWarehouse)

                resolve(updatedWarehouse);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    toggleSuspendWarehouseById: async (warehouseId: any, isSuspended: boolean) => {
        return new Promise(async (resolve, reject) => {
            try {

                const suspendedWarehouse = await Warehouse.findByIdAndUpdate(warehouseId,

                    { $set: { issuspended: isSuspended } },

                    { new: true });

                if (!suspendedWarehouse) {

                    throw new Error('Warehouse not found');
                }

                resolve(suspendedWarehouse);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    deleteWarehouseById: async (warehouseId: any) => {
        return new Promise(async (resolve, reject) => {
            try {

                const deletedWarehouse = await Warehouse.findByIdAndDelete(warehouseId);

                if (!deletedWarehouse) {

                    throw new Error('Warehouse not found');
                }

                resolve(deletedWarehouse);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    getVendorAllCustomers: (vendorId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {

                const query: any = { vendorId: new mongoose.Types.ObjectId(vendorId) };
                const skip = (data.page - 1) * data.limit;


                if (data.status && data.status !== "all") {

                    query.typweOfCustomer = data.status
                }


                const basePipeline: any[] = [
                    { $match: query },

                    {
                        $lookup: {
                            from: "users",
                            localField: "customerId",
                            foreignField: "_id",
                            as: "userDetails",
                        }
                    },
                    {
                        $lookup: {
                            from: "temporaryusers",
                            localField: "customerId",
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

                // Add search if exists
                if (data.search) {
                    basePipeline.push({
                        $match: {
                            "userDetails.userName": {
                                $regex: data.search,
                                $options: "i"
                            }
                        }
                    });
                }

                // For customers result (with skip & limit)
                const dataPipeline = [
                    ...basePipeline,
                    { $skip: skip },
                    { $limit: data.limit }
                ];

                // For total count (no skip & limit)
                const totalPipeline = [
                    ...basePipeline,
                    { $count: "total" }
                ];

                const [customers, totalResult] = await Promise.all([
                    CustomerOfVendor.aggregate(dataPipeline),
                    CustomerOfVendor.aggregate(totalPipeline)
                ]);

                const total = totalResult[0]?.total || 0;



                resolve({
                    result: customers,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Customers fetched successfully",
                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    }





}
