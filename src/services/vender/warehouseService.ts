


import { Warehouse, IWarehouse } from "../../models/warehouse";
import { ProductStockVender } from "../../models/product"
import { GetallArrgu, } from "../../types/product"
import { USER_ROLES } from "../../utils/constants";
import mongoose from "mongoose";


export const warehouseService = {

    // create a new warehouse
    createWarehouse: async (userData: any, warehouseData: IWarehouse) => {

        return new Promise(async (resolve, reject) => {
            try {


                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }

                // check this api access vendor employe

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    const checkAccess = userData?.access?.includes("warehouse")


                    if (!checkAccess || userData?.allowWareHouse?.length !== 0) {

                        throw new Error("You can't create warehouse")
                    }
                }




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
        });
    },

    // get all warehouses by vendorId
    getWarehousesByVendorId: async (userData: any, { search, limit, page, status }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {

                let vendorId

                const query: any = { vendorId: vendorId }


                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    query.vendorId = userData?.vendorId

                    const checkAccess = userData?.access?.includes("warehouse")

                    if (!checkAccess) {

                        throw new Error("You can't access this api")
                    }

                    if (userData?.allowWareHouse?.length !== 0) {

                        query._id = {
                            $in: (userData?.allowWareHouse || []).map(
                                (wid: any) => new mongoose.Types.ObjectId(String(wid))
                            ),
                        };
                    }

                } else {

                    query.vendorId = userData?._id
                }


                // search 

                if (search) {
                    query.$or = [
                        { shop_name: { $regex: search, $options: "i" } },
                        { location: { $regex: search, $options: "i" } },
                    ];
                }

                // filter

                if (status && status !== "all") {
                    if (status === "active") {

                        query.issuspended = false
                    } else {

                        query.issuspended = true
                    }
                }

                const skip = (page - 1) * limit;

                const [result, total] = await Promise.all([
                    Warehouse.find(query)
                        .sort({ createdAt: -1 })
                        .skip(skip)
                        .limit(limit)
                        .lean(),
                    Warehouse.countDocuments(query),
                ]);

                resolve({
                    result,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "",
                });

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    // find warehouse by id
    getWarehouseById: async (warehouseId: any) => {
        return new Promise(async (resolve, reject) => {
            try {

                const warehouse = await Warehouse.findById(warehouseId);

                if (!warehouse) {

                    throw new Error('Warehouse not found');
                }

                resolve(warehouse);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    // update warehouse by id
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

    // suspend or remove suspended warehouse by id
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

    // delete warehouse by id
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

    // attach vendor product to warehouse

    attachProductToWarehouse: async (warehouseId: any, data: { productId: any, stock: number }) => {

        return new Promise(async (resolve, reject) => {
            try {

                const warehouse: any = await Warehouse.findById(warehouseId);

                if (!warehouse) {

                    throw new Error('Warehouse not found');
                }

                if (warehouse.suspended) {

                    throw new Error('Cannot attach product to a suspended warehouse');
                }

                // Check if product already exists in the warehouse

                const isexisting: any = await ProductStockVender.findOne({ _id: data.productId, 'availableWarehouses.warehouseId': warehouseId });

                if (isexisting) {

                    console.log(isexisting);

                    throw new Error('Product already attached to this warehouse');
                }

                // If not, add the product to the warehouse

                const result = await ProductStockVender.findOneAndUpdate(

                    { _id: data.productId },

                    {

                        $push: {

                            availableWarehouses: {

                                warehouseId: warehouseId,
                                stock: data.stock

                            }

                        }

                    },

                    { new: true, }

                );

                resolve(result);


            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    // get all products by warehouse id

    getProductsByWarehouseId: async (warehouseId: any, { limit, page, search }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {

                const isNumber = !isNaN(Number(search));

                const searchMatch =
                    search && search.trim()
                        ? {
                            $match: {
                                $or: [

                                    { "productDetails.productName": { $regex: search, $options: "i" } },
                                    { "brandDetails.name": { $regex: search, $options: "i" } },


                                    ...(isNumber
                                        ? [
                                            { "productDetails.width": Number(search) },
                                            { "productDetails.height": Number(search) },
                                            { "productDetails.size": Number(search) },
                                        ]
                                        : []),
                                ],
                            },
                        }
                        : null;

                console.log(searchMatch)
                const pipeline = [


                    { $unwind: "$availableWarehouses" },

                    { $match: { "availableWarehouses.warehouseId": new mongoose.Types.ObjectId(warehouseId) } },
                    {
                        $lookup: {
                            from: "products",
                            localField: "productId",
                            foreignField: "_id",
                            as: "productDetails"
                        }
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
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: { $eq: ["$origin._id", "$$originId"] },
                                    },
                                },
                                { $project: { _id: 0, origin: 1 } },
                            ],
                            as: "originDetails",
                        },
                    },
                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                    },
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } },
                            ],
                            as: "yearOfManufacturerDetails",
                        },
                    },

                    {
                        $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $unwind: { path: "$brandDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $unwind: { path: "$originDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $unwind: { path: "$yearOfManufacturerDetails", preserveNullAndEmptyArrays: true }
                    },
                    // 🔥 SEARCH GOES HERE
                    ...(searchMatch ? [searchMatch] : []),


                ]

                const skip = (page - 1) * limit;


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

                const [products, countResult] = await Promise.all([
                    ProductStockVender.aggregate(dataPipeline as any),
                    ProductStockVender.aggregate(countPipeline as any)
                ]);

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: products,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Products fetched successfully",
                });

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    // update product stock in warehouse

    updateProductStockInWarehouse: async (warehouseId: any, productId: any, stock: any) => {
        console.log({ warehouseId, productId, stock });
        return new Promise(async (resolve, reject) => {
            try {

                const result = await ProductStockVender.findOneAndUpdate(
                    {
                        _id: new mongoose.Types.ObjectId(productId),
                        "availableWarehouses.warehouseId": new mongoose.Types.ObjectId(warehouseId),
                    },
                    {
                        $set: { "availableWarehouses.$.stock": stock },
                    },
                    { new: true }
                );

                if (!result) {

                    throw new Error('Product or Warehouse not found');
                }

                resolve(result);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    // update product status in warehouse

    updateProductStatusInWarehouse: async (warehouseId: any, productId: any, status: boolean) => {
        console.log({ warehouseId, productId, status });
        return new Promise(async (resolve, reject) => {
            try {

                const result = await ProductStockVender.findOneAndUpdate(
                    {
                        _id: new mongoose.Types.ObjectId(productId),
                        "availableWarehouses.warehouseId": new mongoose.Types.ObjectId(warehouseId),
                    },
                    {
                        $set: { "availableWarehouses.$.status": status },
                    },
                    { new: true }
                );

                if (!result) {

                    throw new Error('Product or Warehouse not found');
                }

                resolve(result);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    getAllWarehouse: (userId: any, { limit, page, search }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {



                const query: any = { vendorId: new mongoose.Types.ObjectId(userId) }
                const skip = (page - 1) * limit;

                if (search) {

                    query.shop_name = { $regex: search, $options: "i" }

                }


                const pipeline = [

                    { $match: query }
                ]

                const dataPipeline = [
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: limit }

                ]

                const countPipeline = [
                    ...pipeline,
                    { $count: "total" }

                ]


                const [result, countResult] = await Promise.all([
                    Warehouse.aggregate(dataPipeline as any),
                    Warehouse.aggregate(countPipeline)
                ])

                const total = countResult[0]?.total || 0;

                resolve({
                    result,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Warehouse fetched successfully",
                });



            } catch (error: any) {

                reject(error.message)
            }
        })
    }



};