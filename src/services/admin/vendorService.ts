
import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { Order } from "../../models/order"
import mongoose from "mongoose"
import { User } from "../../models/user"
import { USER_ROLES } from "../../utils/constants"
import { IWarehouse, Warehouse } from "../../models/warehouse"


export const adminVendorServices = {






    getVendorAllStocks: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reejct) => {

            try {
                const query: any = { requestedBy: new mongoose.Types.ObjectId(userId) }

                if (data.search) {

                }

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

    getVendorUnderAllSalesAgent: (id: any, { search, limit, page }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = { salesAgentOwner: new mongoose.Types.ObjectId(id), role: USER_ROLES.SALES_EXECUTIVE }

                if (search) {
                    query.$or = [
                        { userName: { $regex: search, $options: 'i' } },
                    ]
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

                const result = await Warehouse.findById(warehouseId)

                if (!result) {

                    throw new Error("Warehouse not found")
                }

                resolve(result)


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

    updateWarehouseById: async (warehouseId: any, updateData: Partial<IWarehouse>) => {
        return new Promise(async (resolve, reject) => {
            try {

                const updatedWarehouse = await Warehouse.findByIdAndUpdate(warehouseId, updateData, { new: true });

                if (!updatedWarehouse) {

                    throw new Error('Warehouse not found');
                }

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





}
