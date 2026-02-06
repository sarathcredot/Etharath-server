

import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { USER_ROLES, VERIFY_STATUS } from "../../utils/constants"
import { Brand } from "../../models/brand";
import mongoose, { Schema, model, Document, ObjectId } from 'mongoose';
import { Warehouse } from "../../models/warehouse";
import { User } from "../../models/user";
import { VendorEmployee } from "../../models/vendorEmployee";
import e from "express";
import { ProCategory } from "../../models/productCategory";







export const vendorProductService = {



    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             let query: any = { isVerified: VERIFY_STATUS.APPROVED, isSuspend: false };



    //             if (search) {
    //                 query.$or = [
    //                     { productName: { $regex: search, $options: 'i' } },
    //                     { category: { $regex: search, $options: 'i' } },
    //                 ];
    //             }

    //             const skip = (page - 1) * limit;

    //             const [products, total] = await Promise.all([

    //                 Product.aggregate([

    //                     {
    //                         $match: query
    //                     },
    //                     {
    //                         $lookup: {
    //                             from: "brands",
    //                             localField: "brand",
    //                             foreignField: "_id",
    //                             as: "brand"

    //                         }
    //                     },
    //                     {
    //                         $unwind: "$brand"
    //                     },
    //                     {
    //                         $lookup: {
    //                             from: "attributes",
    //                             let: { originId: "$origin" },
    //                             pipeline: [
    //                                 { $unwind: "$origin" },
    //                                 {
    //                                     $match: {
    //                                         $expr: { $eq: ["$origin._id", "$$originId"] }
    //                                     }
    //                                 },
    //                                 { $project: { _id: 0, origin: 1 } }
    //                             ],
    //                             as: "originDetails"
    //                         }
    //                     },
    //                     {
    //                         $lookup: {
    //                             from: "attributes",
    //                             let: { yearId: "$yearOfManufacturer" },
    //                             pipeline: [
    //                                 { $unwind: "$yearOfManufacturer" },
    //                                 {
    //                                     $match: {
    //                                         $expr: { $eq: ["$yearOfManufacturer._id", "$$yearId"] }
    //                                     }
    //                                 },
    //                                 { $project: { _id: 0, yearOfManufacturer: 1 } }
    //                             ],
    //                             as: "yearOfManufacturerDetails"
    //                         }
    //                     },
    //                     {
    //                         $unwind: "$yearOfManufacturerDetails"
    //                     },

    //                     {
    //                         $unwind: "$originDetails"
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


    //                 Product.countDocuments(query),
    //             ]);



    //             resolve({
    //                 result: products,
    //                 total,
    //                 currentPage: page,
    //                 totalPages: Math.ceil(total / limit),
    //                 message: "Products fetched successfully",
    //             });
    //         } catch (error) {
    //             reject({ message: "Failed to fetch products", error });
    //         }
    //     });
    // },


    // getAllProduct: ({ search, page, limit }: GetallArrgu) => {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             let query: any = { isVerified: VERIFY_STATUS.APPROVED, isSuspend: false };

    //             if (search) {
    //                 query.$or = [
    //                     { productName: { $regex: search, $options: "i" } },
    //                     { category: { $regex: search, $options: "i" } },
    //                 ];
    //             }

    //             const skip = (page - 1) * limit;

    //             const [products, total] = await Promise.all([
    //                 Product.aggregate([
    //                     // Match basic query
    //                     { $match: query },

    //                     // Lookup brand
    //                     {
    //                         $lookup: {
    //                             from: "brands",
    //                             localField: "brand",
    //                             foreignField: "_id",
    //                             as: "brand",
    //                         },
    //                     },
    //                     { $unwind: "$brand" },

    //                     // Lookup origin with status filter
    //                     {
    //                         $lookup: {
    //                             from: "attributes",
    //                             let: { originId: "$origin" },
    //                             pipeline: [
    //                                 { $unwind: "$origin" },
    //                                 {
    //                                     $match: {
    //                                         $expr: {
    //                                             $and: [
    //                                                 { $eq: ["$origin._id", "$$originId"] },
    //                                                 { $eq: ["$origin.status", true] }
    //                                             ]
    //                                         }
    //                                     }
    //                                 },
    //                                 { $project: { _id: 0, origin: 1 } }
    //                             ],
    //                             as: "originDetails"
    //                         }
    //                     },

    //                     // Lookup yearOfManufacturer with status filter
    //                     {
    //                         $lookup: {
    //                             from: "attributes",
    //                             let: { yearId: "$yearOfManufacturer" },
    //                             pipeline: [
    //                                 { $unwind: "$yearOfManufacturer" },
    //                                 {
    //                                     $match: {
    //                                         $expr: {
    //                                             $and: [
    //                                                 { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
    //                                                 { $eq: ["$yearOfManufacturer.status", true] }
    //                                             ]
    //                                         }
    //                                     }
    //                                 },
    //                                 { $project: { _id: 0, yearOfManufacturer: 1 } }
    //                             ],
    //                             as: "yearOfManufacturerDetails"
    //                         }
    //                     },

    //                     // Exclude products where either attribute is inactive
    //                     {
    //                         $match: {
    //                             originDetails: { $ne: [] },
    //                             yearOfManufacturerDetails: { $ne: [] }
    //                         }
    //                     },

    //                     // Unwind lookup results for easier access
    //                     { $unwind: "$originDetails" },
    //                     { $unwind: "$yearOfManufacturerDetails" },

    //                     // Sort and paginate
    //                     { $sort: { createdAt: -1 } },
    //                     { $skip: skip },
    //                     { $limit: limit }
    //                 ]),

    //                 // Count total matching documents
    //                 Product.countDocuments(query),
    //             ]);

    //             resolve({
    //                 result: products,
    //                 total,
    //                 currentPage: page,
    //                 totalPages: Math.ceil(total / limit),
    //                 message: "Products fetched successfully",
    //             });

    //         } catch (error) {
    //             reject({ message: "Failed to fetch products", error });
    //         }
    //     });
    // },


    getAllProduct: ({ search, page, limit }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                let query: any = { isVerified: VERIFY_STATUS.APPROVED, isSuspend: false, addToList: true };

                if (search) {
                    query.$or = [
                        { productName: { $regex: search, $options: "i" } },
                        { category: { $regex: search, $options: "i" } },
                    ];
                }

                const skip = (page - 1) * limit;

                // Common aggregation pipeline for both products and total count
                const productsPipeline: any[] = [
                    { $match: query },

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

                    // Lookup origin with status filter
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$origin._id", "$$originId"] },
                                                { $eq: ["$origin.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, origin: 1 } }
                            ],
                            as: "originDetails"
                        }
                    },

                    // Lookup yearOfManufacturer with status filter
                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                                { $eq: ["$yearOfManufacturer.status", true] }
                                            ]
                                        }
                                    }
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } }
                            ],
                            as: "yearOfManufacturerDetails"
                        }
                    },

                    // Exclude products where either attribute is inactive
                    {
                        $match: {
                            originDetails: { $ne: [] },
                            yearOfManufacturerDetails: { $ne: [] }
                        }
                    },

                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" }
                ];

                // Fetch paginated products
                const productsPromise = Product.aggregate([
                    ...productsPipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: limit }
                ]);

                // Fetch total count after all filters
                const countPromise = Product.aggregate([
                    ...productsPipeline,
                    { $count: "total" }
                ]);

                const [products, countResult] = await Promise.all([productsPromise, countPromise]);
                const total = countResult[0]?.total || 0;

                resolve({
                    result: products,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Products fetched successfully",
                });

            } catch (error) {
                reject({ message: "Failed to fetch products", error });
            }
        });
    },


    getProductById: (proID: any) => {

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

                resolve(product[0])

            } catch (error: any) {
                reject(error.message);
            }
        });
    },



    addOwnProduct: (userData: any, data: ProductType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const brandData = await Brand.findById({ _id: data.brand })

                if (!brandData?.isActive) {

                    throw new Error("this selected brand not active")
                }

                let createdId



                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    createdId = userData?.vendorId

                } else {

                    createdId = userData?._id
                }

                const final = new Product({
                    ...data,
                    isVerified: VERIFY_STATUS.PENDING,
                    createdBY: createdId,
                    vendorRequested: true,
                    isSuspend: true

                })
                const result = await final.save()






                resolve(result)



            } catch (error: any) {

                reject(error.message);
            }
        })
    },

    // get all i am created product

    getOwnProducts: (userData: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reejct) => {

            try {



                const getProductData = async (id: any) => {
                    let query: any = { createdBY: new mongoose.Types.ObjectId(id) };

                    if (data.search) {
                        query.$or = [
                            { productName: { $regex: data.search, $options: "i" } },
                            { category: { $regex: data.search, $options: "i" } },
                        ];
                    }

                    const pipeline: any[] = [
                        { $match: query },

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




                }


                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    getProductData(userData.venderId)

                } else {

                    getProductData(userData?._id)
                }



            } catch (error: any) {

                reejct(error.message);
            }
        })
    },

    updateOwnProduct: (userData: any, proId: any, data: ProductType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const productData = await Product.findById(proId)

                if (!productData) {

                    throw new Error("product not found")
                }

                let createdId



                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    createdId = userData?.vendorId

                } else {

                    createdId = userData?._id
                }


                if (productData.createdBY.toString() !== createdId.toString()) {
                    throw new Error("you are not authorized to update this product")
                }

                const brandData = await Brand.findById({ _id: data.brand })

                if (!brandData?.isActive) {

                    throw new Error("this selected brand not active")
                }

                const result = await Product.findByIdAndUpdate(
                    { _id: proId },
                    {
                        $set: {
                            ...data,
                            isVerified: VERIFY_STATUS.PENDING
                        }
                    },
                    { new: true }
                );

                if (!result) {
                    throw new Error("Product not found");
                }

                resolve({
                    message: "Product updated successfully",
                    result
                });

            } catch (error: any) {

                reject(error.message);
            }
        })
    },

    // add stock in product

    productAccessRequestByVender: (data: AccessRequesType) => {

        return new Promise(async (resolve, reejct) => {

            try {

                const productDetails: any = await Product.findById({ _id: data.productId })

                if (!productDetails || productDetails.isVerified === VERIFY_STATUS.PENDING || productDetails.isVerified === VERIFY_STATUS.REJECTED || productDetails.isSuspend === true) {

                    throw new Error("you can't sent request this product ")
                }

                const final = new ProductStockVender(data)

                const result = await final.save()

                if (result) {


                    // attach all warehouse this product 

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

                    resolve(result)

                } else {

                    throw new Error('Failed to add product stock');
                }

            } catch (error: any) {

                reejct(error.message)
            }
        })

    },

    // find all my stock in products

    getAllMyProduct: (userData: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reejct) => {

            try {

                let createdId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    createdId = userData?.vendorId
                } else {

                    createdId = userData?._id
                }

                const query: any = { requestedBy: new mongoose.Types.ObjectId(createdId) }

                if (data.search) {


                }

                if (data.status) {

                    query.isVerified = data.status
                }
                if (data.isSuspend) {

                    query.isSuspend = data.isSuspend
                }

                const skip = (data.page - 1) * data.limit;


                // let pipeline = [

                //     {
                //         $match: query
                //     },

                //     {
                //         $lookup: {
                //             from: "products",
                //             localField: "productId",
                //             foreignField: "_id",
                //             as: "product"

                //         }
                //     },

                //     {
                //         $unwind: "$product"
                //     },
                //     {
                //         $lookup: {
                //             from: "brands",
                //             localField: "product.brand",
                //             foreignField: "_id",
                //             as: "brand"

                //         }
                //     },
                //     {
                //         $unwind: "$brand"
                //     },

                // ]

                // if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                //     pipeline.push(
                //         {
                //             $addFields: {
                //                 availableWarehouses: {
                //                     $filter: {
                //                         input: "$availableWarehouses",
                //                         as: "wh",
                //                         cond: {
                //                             $in: ["$$wh.warehouseId", allowedWarehouses]
                //                         }
                //                     }
                //                 }
                //             }
                //         }
                //     )
                // }



                let pipeline: any[] = [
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
                    { $unwind: "$product" },

                    {
                        $lookup: {
                            from: "brands",
                            localField: "product.brand",
                            foreignField: "_id",
                            as: "brand"
                        }
                    },
                    { $unwind: "$brand" }
                ];

                let allowedWarehouses: any[] = [];

                // chekc this api access vendor employee
                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE && userData?.allowWareHouse?.length !== 0) {

                    // fetch warehouses for this vendor so we can restrict availableWarehouses in aggregation
                    // const warehouses = await Warehouse.find({ vendorId: createdId }, { _id: 1 });
                    allowedWarehouses = userData?.allowedWarehouses
                    pipeline.push(
                        // 🔹 Filter allowed warehouses
                        {
                            $addFields: {
                                availableWarehouses: {
                                    $filter: {
                                        input: "$availableWarehouses",
                                        as: "wh",
                                        cond: {
                                            $in: ["$$wh.warehouseId", allowedWarehouses]
                                        }
                                    }
                                }
                            }
                        },

                        // 🔹 Remove products with no accessible stock
                        {
                            $match: {
                                "availableWarehouses.0": { $exists: true }
                            }
                        }
                    );
                }



                const dataPipeline = [
                    ...pipeline,
                    {
                        $sort: { createdAt: -1 }
                    },
                    {
                        $skip: skip
                    },
                    {
                        $limit: data.limit
                    }
                ]

                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];





                const [products, total] = await Promise.all([

                    ProductStockVender.aggregate(dataPipeline as any),

                    ProductStockVender.countDocuments(countPipeline)
                ])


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

    // find all my stock in products for order create

    getAllMyProductForOrderCreate: (userData: any,) => {

        return new Promise(async (resolve, reejct) => {

            try {

                let createdId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    createdId = userData?.vendorId
                } else {

                    createdId = userData?._id
                }

                const query: any = { requestedBy: new mongoose.Types.ObjectId(createdId), isSuspend: false }




                let pipeline: any[] = [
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
                    { $unwind: "$product" },

                    {
                        $lookup: {
                            from: "brands",
                            localField: "product.brand",
                            foreignField: "_id",
                            as: "brand"
                        }
                    },
                    { $unwind: "$brand" }
                ];

                // let allowedWarehouses: any[] = [];

                // // chekc this api access vendor employee
                // if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE && userData?.allowWareHouse?.length !== 0) {

                //     // fetch warehouses for this vendor so we can restrict availableWarehouses in aggregation
                //     // const warehouses = await Warehouse.find({ vendorId: createdId }, { _id: 1 });
                //     allowedWarehouses = userData?.allowedWarehouses
                //     pipeline.push(
                //         // 🔹 Filter allowed warehouses
                //         {
                //             $addFields: {
                //                 availableWarehouses: {
                //                     $filter: {
                //                         input: "$availableWarehouses",
                //                         as: "wh",
                //                         cond: {
                //                             $in: ["$$wh.warehouseId", allowedWarehouses]
                //                         }
                //                     }
                //                 }
                //             }
                //         },

                //         // 🔹 Remove products with no accessible stock
                //         {
                //             $match: {
                //                 "availableWarehouses.0": { $exists: true }
                //             }
                //         }
                //     );
                // } else {

                //     pipeline.push(

                //         // ================= WAREHOUSE UNWIND =================
                //         {
                //             $unwind: "$availableWarehouses"
                //         },

                //         // ================= WAREHOUSE LOOKUP =================
                //         {
                //             $lookup: {
                //                 from: "warehouses",
                //                 localField: "availableWarehouses.warehouseId",
                //                 foreignField: "_id",
                //                 as: "warehouseDetails"
                //             }
                //         },
                //         {
                //             $unwind: {
                //                 path: "$warehouseDetails",
                //                 preserveNullAndEmptyArrays: true
                //             }
                //         },

                //         // ================= WAREHOUSE FILTER =================
                //         {
                //             $match: {
                //                 "warehouseDetails.issuspended": { $ne: true }
                //             }
                //         },

                //         {
                //             $addFields: {
                //                 availableWarehouse: {
                //                     warehouseId: "$availableWarehouses.warehouseId",
                //                     stock: "$availableWarehouses.stock",
                //                     status: "$availableWarehouses.status",
                //                     warehouseDetails: "$warehouseDetails"
                //                 }
                //             }
                //         },

                //     )
                // }



                let allowedWarehouses: any[] = [];

                // ✅ vendor employee warehouse restriction
                if (
                    userData?.role === USER_ROLES.VENDOR_EMPLOYEE &&
                    Array.isArray(userData?.allowedWarehouses) &&
                    userData.allowedWarehouses.length > 0
                ) {
                    // ✅ normalize to ObjectId (handles string ids safely)
                    allowedWarehouses = userData.allowedWarehouses.map((id: any) =>
                        typeof id === "string" ? new mongoose.Types.ObjectId(id) : id
                    );

                    pipeline.push(
                        // 🔹 keep only allowed warehouses
                        {
                            $addFields: {
                                availableWarehouses: {
                                    $filter: {
                                        input: "$availableWarehouses",
                                        as: "wh",
                                        cond: { $in: ["$$wh.warehouseId", allowedWarehouses] }
                                    }
                                }
                            }
                        },

                        // 🔹 unwind so we can lookup warehouse details + filter suspended
                        { $unwind: "$availableWarehouses" },

                        { $match: { "availableWarehouses.status": true } },

                        {
                            $lookup: {
                                from: "warehouses",
                                localField: "availableWarehouses.warehouseId",
                                foreignField: "_id",
                                as: "warehouseDetails"
                            }
                        },
                        { $unwind: { path: "$warehouseDetails", preserveNullAndEmptyArrays: false } },

                        // 🔹 remove suspended warehouses
                        { $match: { "warehouseDetails.issuspended": { $ne: true } } },

                        // 🔹 rebuild a clean warehouse object (same style as your else branch)
                        {
                            $addFields: {
                                availableWarehouse: {
                                    warehouseId: "$availableWarehouses.warehouseId",
                                    stock: "$availableWarehouses.stock",
                                    status: "$availableWarehouses.status",
                                    warehouseDetails: "$warehouseDetails"
                                }
                            }
                        }
                    );
                } else {

                    pipeline.push(
                        // ================= WAREHOUSE UNWIND =================
                        { $unwind: "$availableWarehouses" },
                        { $match: { "availableWarehouses.status": true } },

                        // ================= WAREHOUSE LOOKUP =================
                        {
                            $lookup: {
                                from: "warehouses",
                                localField: "availableWarehouses.warehouseId",
                                foreignField: "_id",
                                as: "warehouseDetails"
                            }
                        },
                        { $unwind: { path: "$warehouseDetails", preserveNullAndEmptyArrays: false } },

                        // ================= WAREHOUSE FILTER =================
                        { $match: { "warehouseDetails.issuspended": { $ne: true } } },

                        {
                            $addFields: {
                                availableWarehouse: {
                                    warehouseId: "$availableWarehouses.warehouseId",
                                    stock: "$availableWarehouses.stock",
                                    status: "$availableWarehouses.status",
                                    warehouseDetails: "$warehouseDetails"
                                }
                            }
                        }
                    );
                }


                pipeline.push({
                    $group: {
                        _id: "$_id", // product stock vendor doc id
                        product: { $first: "$product" },
                        availableWarehouses: { $push: "$availableWarehouse" }
                    }
                });




                const dataPipeline = [
                    ...pipeline,
                    {
                        $sort: { createdAt: -1 }
                    },
                ]

                const countPipeline = [
                    ...pipeline,
                    { $count: "total" },
                ];





                const [products, total] = await Promise.all([

                    ProductStockVender.aggregate(dataPipeline as any),

                    ProductStockVender.aggregate(countPipeline)
                ])

                const totalCount = total[0]?.total || 0;

                resolve({
                    result: products,
                    total: totalCount,
                    // currentPage: data.page,
                    // totalPages: Math.ceil(total / data.limit),
                    message: "Products fetched successfully",
                });




            } catch (error: any) {

                reejct(error.message)
            }

        })


    },




    getMyProductStockById: (reqId: any) => {


        return new Promise(async (resolve, reject) => {

            try {

                const result = await ProductStockVender.aggregate([

                    { $match: { _id: new mongoose.Types.ObjectId(reqId) } },
                    {
                        $lookup: {
                            from: "products",
                            localField: "productId",
                            foreignField: "_id",
                            as: "product"
                        }
                    },
                    { $unwind: "$product" },
                    {
                        $lookup: {
                            from: "brands",
                            localField: "product.brand",
                            foreignField: "_id",
                            as: "brand"
                        }
                    },
                    { $unwind: "$brand" }
                ]);

                if (!result) {

                    throw new Error("no stock details found")
                }

                resolve(result[0])

            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    isSuspendProductStock: (reqId: any, isSuspend: boolean) => {
        return new Promise(async (resolve, reject) => {
            try {

                const result = await ProductStockVender.findByIdAndUpdate(
                    { _id: reqId },
                    {
                        $set: { isSuspend: isSuspend }
                    },
                    { new: true }
                );

                if (!result) {
                    throw new Error("Product stock not found");
                }

                resolve({
                    message: isSuspend ? "Product stock suspended successfully" : "Product stock activated successfully",
                    result
                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    stockEditById: (reqId: any, data: ProductStockVenderType) => {
        return new Promise(async (resolve, reject) => {
            try {


                const stockData = await ProductStockVender.findById(reqId)

                if (stockData?.isSuspend) {

                    throw new Error("This stock has been suspended by the admin. Please contact support for assistance")
                }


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

    deleteProductStock: (reqId: any) => {
        return new Promise(async (resolve, reject) => {
            try {

                const result = await ProductStockVender.findByIdAndDelete({ _id: reqId })

                if (!result) {
                    throw new Error("Product stock not found");
                }

                resolve({
                    message: "Product stock deleted successfully",
                    result
                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    },
    getAllProductCategory: () => {
    
            return new Promise(async (resolve, reject) => {
    
                try {
                    console.log('IN - 2')
                    const result = await ProCategory.find();
                    console.log({result})
    
                    resolve({
                    message: "Product categories fetched successfully",
                    result
                });
    
                } catch (error) {
                    console.log("ERROR = = ",error)
    
                    reject(error);
                }
            });
        },

}

