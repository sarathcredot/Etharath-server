
import { ProductType, GetallArrgu, ProductStockVenderType, AccessRequesType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { VERIFY_STATUS } from "../../utils/constants"
import { Brand } from "../../models/brand";
import mongoose, { Schema, model, Document, ObjectId } from 'mongoose';
import { create } from "domain";
import { Order } from "../../models/order";
import { Warehouse } from "../../models/warehouse";


export const adminProductService = {


    getAllProduct: ({ search, status, isSuspend, page, limit }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                let query: any = {};

                if (status) query.isVerified = status;


                if (isSuspend) query.isSuspend = JSON.parse(isSuspend);

                if (search) {
                    const isNumeric = !isNaN(search);
                    query.$or = [
                        { productName: { $regex: search, $options: 'i' } },
                        ...(
                            isNumeric
                                ? [
                                    { width: Number(search) },
                                    { height: Number(search) },
                                    { size: Number(search) },
                                ]
                                : []
                        ),
                    ];
                }

                const skip = limit ? (page - 1) * limit : 0;

                // Build aggregate pipeline
                const pipeline: any[] = [
                    { $match: query },
                    {
                        $lookup: {
                            from: "brands",
                            localField: "brand",
                            foreignField: "_id",
                            as: "brand",
                        },
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "createdBY",
                            foreignField: "_id",
                            as: "created",
                        },
                    },
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$origin" },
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
                            let: { yearId: "$yearOfManufacturer" },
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
                    { $unwind: "$yearOfManufacturerDetails" },
                    { $unwind: "$originDetails" },
                    { $unwind: "$brand" },
                    { $unwind: "$created" },
                    { $sort: { createdAt: -1 } },
                    ...(limit ? [{ $skip: skip }, { $limit: limit }] : []), // Conditional pagination
                ];

                // const [products, total] = await Promise.all([
                //     Product.aggregate([

                //         {
                //             $match: query
                //         },
                //         {
                //             $lookup: {
                //                 from: "brands",
                //                 localField: "brand",
                //                 foreignField: "_id",
                //                 as: "brand"

                //             }
                //         },
                //         {
                //             $lookup: {
                //                 from: "users",
                //                 localField: "createdBY",
                //                 foreignField: "_id",
                //                 as: "created"

                //             }
                //         },
                //         {
                //             $lookup: {
                //                 from: "attributes",
                //                 let: { originId: "$origin" },
                //                 pipeline: [
                //                     { $unwind: "$origin" },
                //                     {
                //                         $match: {
                //                             $expr: { $eq: ["$origin._id", "$$originId"] }
                //                         }
                //                     },
                //                     { $project: { _id: 0, origin: 1 } }
                //                 ],
                //                 as: "originDetails"
                //             }
                //         },
                //         {
                //             $lookup: {
                //                 from: "attributes",
                //                 let: { yearId: "$yearOfManufacturer" },
                //                 pipeline: [
                //                     { $unwind: "$yearOfManufacturer" },
                //                     {
                //                         $match: {
                //                             $expr: { $eq: ["$yearOfManufacturer._id", "$$yearId"] }
                //                         }
                //                     },
                //                     { $project: { _id: 0, yearOfManufacturer: 1 } }
                //                 ],
                //                 as: "yearOfManufacturerDetails"
                //             }
                //         },
                //         {
                //             $unwind: "$yearOfManufacturerDetails"
                //         },

                //         {
                //             $unwind: "$originDetails"
                //         },
                //         {
                //             $unwind: "$brand"
                //         },
                //         {
                //             $unwind: "$created"
                //         },


                //         {
                //             $sort: { createdAt: -1 }
                //         },
                //         {
                //             $skip: skip
                //         },

                //         {
                //             $limit: limit
                //         }
                //     ]),
                //     Product.countDocuments(query),
                // ]);

                const [products, total] = await Promise.all([
                    Product.aggregate(pipeline),
                    Product.countDocuments(query),
                ]);
                resolve({
                    result: products,
                    total,
                    currentPage: page,
                    totalPages: limit ? Math.ceil(total / limit) : 1,
                    message: "Products fetched successfully",
                });
            } catch (error) {
                reject({ message: "Failed to fetch products", error });
            }
        });
    },

    getProductById: (proID: string) => {
        return new Promise(async (resolve, reject) => {
            try {

                const product = await Product.aggregate([

                    {
                        $match: { _id: new mongoose.Types.ObjectId(proID) }
                    },
                    {
                        $lookup: {
                            from: "brands",
                            localField: "brand",
                            foreignField: "_id",
                            as: "brand"

                        }
                    },
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$origin" },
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
                            let: { yearId: "$yearOfManufacturer" },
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
                        $unwind: "$yearOfManufacturerDetails"
                    },

                    {
                        $unwind: "$originDetails"
                    },
                    {
                        $unwind: "$brand"
                    },


                ])

                if (product.length === 0) {

                    throw new Error("product not found")
                }

                console.log("pro", product)

                resolve(product[0])

            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    getAllStocksByProdectId: (proId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {


                let query: any = { productId: new mongoose.Types.ObjectId(proId) };

                if (data.status) {
                    query.isVerified = data.status;
                }

                if (data.search) {
                    query.$or = [
                        { location: { $regex: data.search, $options: 'i' } },

                    ];
                }

                if (data.isSuspend) {

                    query.isSuspend = data.isSuspend;

                }

                const skip = (data.page - 1) * data.limit;


                const [stock, total] = await Promise.all([

                    ProductStockVender.aggregate([

                        {
                            $match: query
                        },
                        {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "kycDetails",
                        },
                    },

                    {
                        $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true },
                    },
                        {
                            $lookup: {
                                from: "users",
                                localField: "requestedBy",
                                foreignField: "_id",
                                as: "requestedBy"

                            }

                        },
                        {
                            $unwind: "$requestedBy"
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
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: data.limit
                        }
                    ]),

                    ProductStockVender.countDocuments(query),


                ])

                resolve({
                    result: stock,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Product stocks fetched successfully",
                });



            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    verifyProductStockById: (proId: any, reqId: any, status: string) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await ProductStockVender.findOneAndUpdate({ _id: reqId, productId: proId }, {

                    $set: {
                        isVerified: status
                    }
                },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("not stock details found")
                }

                resolve({
                    result,
                    message: `this product varification update to ${status}`
                })


            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    isSuspendProductStock: (proId: any, reqId: any, isSuspend: boolean) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await ProductStockVender.findOneAndUpdate({ _id: reqId, productId: proId }, {

                    $set: {
                        isSuspend: isSuspend
                    }
                },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("not stock details found")
                }

                resolve({
                    result,
                    message: isSuspend ? "this stock suspended succssfully" : "this stock activated succssfully"
                })



            } catch (error: any) {

                reject(error.message)
            }

        })
    },

    addProductStockUseVendorId: (data: AccessRequesType) => {

        return new Promise(async (resolve, reejct) => {

            try {

                const productDetails: any = await Product.findById({ _id: data.productId })

                if (!productDetails || productDetails.isVerified === VERIFY_STATUS.PENDING || productDetails.isVerified === VERIFY_STATUS.REJECTED || productDetails.isSuspend === true) {

                    throw new Error("you can't sent request this product ")
                }

                const final = new ProductStockVender({
                    ...data,
                    isVerified: VERIFY_STATUS.APPROVED

                })

                const result = await final.save()

                // attach this product to this vendor all warehouse

                if (result) {

                    const warehouses = await Warehouse.find({ vendorId: data.requestedBy })

                    if (warehouses && warehouses.length > 0) {

                        for (const warehouse of warehouses) {

                            await ProductStockVender.findByIdAndUpdate(
                                { _id: result._id },
                                {
                                    $push: {
                                        availableWarehouses: {
                                            warehouseId: warehouse._id,
                                            stock: 0,
                                            status: false
                                        }
                                    }
                                },
                                { new: true }
                            )
                        }

                    }




                }

                resolve(result)



            } catch (error: any) {

                reejct(error.message)
            }
        })


    },

    getProductStockDetialsById: (proId: any, reqId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                // const result = await ProductStockVender.findById({ _id: reqId })
                const result = await ProductStockVender.aggregate([
                    {
                        $match: { _id: new mongoose.Types.ObjectId(reqId) }
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "requestedBy",
                            foreignField: "_id",
                            as: "requestedBy"
                        }
                    },
                    {
                        $unwind: "$requestedBy"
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
                ])

                if (!result) {

                    throw new Error("no stock details found")
                }

                resolve(result[0]);
            } catch (error: any) {

                reject(error.message)
            }
        })


    },

    updateProductStocksById: (reqId: any, data: ProductStockVenderType) => {

        return new Promise(async (resolve, reject) => {
            try {

                const result = await ProductStockVender.findByIdAndUpdate(
                    { _id: reqId },
                    {
                        $set: { ...data }
                    },
                    { new: true }
                );

                if (!result) {
                    throw new Error("Product stock not found");
                }

                resolve({
                    message: "Product stock updated successfully",
                    result
                });

            } catch (error: any) {
                reject(error.message);
            }
        });

    },

    deleteProductStockByID: (reqId: any) => {


        return new Promise(async (resolve, reject) => {

            try {

                const result = await ProductStockVender.findByIdAndDelete({ _id: reqId })

                if (!result) {

                    throw new Error("This stock not found ")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }

        })


    },



    addProduct: (id: any, data: ProductType) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check this product brand is active or not

                const brandData = await Brand.findById({ _id: data.brand })

                if (!brandData?.isActive) {

                    throw new Error("this selected brand not active")
                }

                const final = new Product({
                    ...data,
                    isVerified: VERIFY_STATUS.APPROVED,
                    createdBY: id
                })
                const result = await final.save()

                resolve(result)

            } catch (error: any) {

                reject(error.message)

            }
        })
    },

    updateProduct: (proId: any, data: ProductType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Product.findByIdAndUpdate({ _id: proId },

                    {
                        $set: {
                            ...data
                        }
                    },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("product not found")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)

            }
        })
    },

    deleteProduct: (proId: any) => {

        return new Promise(async (response, reject) => {

            try {

                const result = await Product.findByIdAndDelete({ _id: proId })

                if (!result) {

                    throw new Error("product not found")
                }

                response(result)

            } catch (error: any) {

                reject(error.message)

            }

        })
    },

    verifyProduct: (proId: any, status: string) => {

        return new Promise(async (response, reject) => {

            try {

                const result = await Product.findByIdAndUpdate({ _id: proId }, {

                    $set: {

                        isVerified: status
                    }
                },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("product not found")
                }

                response({
                    result,
                    message: status ? `this product is ${status}` : `this product is ${status}`
                })

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    isSuspendProduct: (proId: any, isSuspend: boolean) => {

        return new Promise(async (response, reject) => {

            try {

                const result = await Product.findByIdAndUpdate({ _id: proId }, {

                    $set: {

                        isSuspend: isSuspend
                    }
                },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("product not found")
                }



                response({

                    result,
                    message: isSuspend ? "Product has been activated" : "product has been deactivated."

                })

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    getVendorRequestedProducts: (adminId: any, data: GetallArrgu) => {


        return new Promise(async (resolve, reject) => {

            try {


                const query: any = {};


                if (data.search) {
                    query.$or = [
                        { productName: { $regex: data.search, $options: "i" } },
                        { category: { $regex: data.search, $options: "i" } },
                    ];
                }

                const pipeline: any[] = [
                    // { $match: query },

                    // Lookup brand
                    {
                        $lookup: {
                            from: "brands",
                            localField: "brand",
                            foreignField: "_id",
                            as: "brand",
                        },
                    },
                    { $unwind: "$brand" },


                    {
                        $lookup: {
                            from: "users",
                            localField: "createdBY",
                            foreignField: "_id",
                            as: "vendorDetails",
                        },
                    },
                    { $unwind: "$vendorDetails" },
                    { $match: { "vendorDetails.role": "vendor" } },

                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: { $eq: ["$origin._id", "$$originId"] }
                                    }
                                },
                                {
                                    $project: {
                                        _id: 0,
                                        origin: "$origin"
                                    }
                                }
                            ],
                            as: "originDetails"
                        }
                    },

                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: { $eq: ["$yearOfManufacturer._id", "$$yearId"] }
                                    }
                                },
                                {
                                    $project: {
                                        _id: 0,
                                        yearOfManufacturer: "$yearOfManufacturer"
                                    }
                                }
                            ],
                            as: "yearOfManufacturerDetails"
                        }
                    },
                    { $unwind: { path: "$originDetails", preserveNullAndEmptyArrays: true } },
                    { $unwind: { path: "$yearOfManufacturerDetails", preserveNullAndEmptyArrays: true } },



                ];

                const skip = (data.page - 1) * data.limit;

                // Fetch paginated products
                const productsPromise = Product.aggregate([
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: data.limit }
                ]);

                // Fetch total count after all filters
                const countPromise = Product.aggregate([
                    ...pipeline,
                    { $count: "total" }
                ]);

                const [products, countResult] = await Promise.all([productsPromise, countPromise]);
                const total = countResult[0]?.total || 0;



                resolve({
                    result: products,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Products fetched successfully",
                });


            } catch (error: any) {

                reject(error.message)
            }


        })


    },

    getallOrderbyProductId: (proId: any, { search, page, limit }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query: any = {}


                const skip = (page - 1) * limit;

                const [orders, ordersCount] = await Promise.all([

                    Order.aggregate([

                        {
                            $match: query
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
                            $match: {
                                "stockDetails.productId": new mongoose.Types.ObjectId(proId)
                            }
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
                            $lookup: {
                                from: "users",
                                localField: "userId",
                                foreignField: "_id",
                                as: "userDetails"

                            }
                        },
                        {
                            $lookup: {
                                from: "users",
                                localField: "vendorId",
                                foreignField: "_id",
                                as: "vendorDetails"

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
                            $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: limit
                        }
                    ]),

                    Order.countDocuments(query)

                ])


                resolve({
                    result: orders,
                    total: ordersCount,
                    currentPage: page,
                    totalPages: Math.ceil(ordersCount / limit),
                    message: "Orders fetched successfully",
                });



            } catch (error: any) {

                reject(error.message)
            }
        })
    }

}