

import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { VERIFY_STATUS, StockStatus } from "../../utils/constants"
import { Brand } from "../../models/brand";
import mongoose, { Schema, model, Document, ObjectId } from 'mongoose';



export const vendorProductService = {

    // getAllProduct: ({ search, page, limit }: GetallArrgu) => {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             let query: any = { isSuspend: false };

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
    //                         $sort: { createdAt: -1 }
    //                     },
    //                     {
    //                         $skip: skip
    //                     },
    //                     {
    //                         $limit: limit
    //                     }
    //                 ]),
    //                 Product.countDocuments(query)
    //             ]);

    //             resolve({
    //                 result: products,
    //                 total,
    //                 currentPage: page,
    //                 totalPages: Math.ceil(total / limit),
    //                 message: "Products fetched successfully",
    //             });

    //         } catch (error) {
    //             reject(error);
    //         }
    //     });
    // },



    getAllProduct: ({ search, page, limit }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                let query: any = { isVerified: VERIFY_STATUS.APPROVED, isSuspend: false };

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



    getProductByID: (proId: string) => {
        return new Promise(async (resolve, reject) => {
            try {
                const product = await Product.aggregate([
                    {
                        $match: { _id: new mongoose.Types.ObjectId(proId), isVerified: VERIFY_STATUS.APPROVED, isSuspend: false }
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
                        $unwind: "$brand"
                    }
                ]);

                if (product.length === 0) {
                    return resolve(null);
                }

                resolve(product[0]);
            } catch (error) {
                reject(error);
            }
        });
    },


    productStockDetailsById: (proId: any, page: number, limit: number) => {


        return new Promise(async (resolve, reject) => {


            try {

                const query = { productId: new mongoose.Types.ObjectId(proId), status: StockStatus.AVAILABLE, isSuspend: false }

                const skip = (page - 1) * limit;

                const [stock, total] = await Promise.all([

                    ProductStockVender.aggregate([

                        {
                            $match: query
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
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: limit
                        }
                    ]),

                    ProductStockVender.countDocuments(query)

                ])



                resolve({
                    result: stock,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Products stocks fetch successfully",
                });

            } catch (error: any) {

                reject(error);
            }
        })

    }


};