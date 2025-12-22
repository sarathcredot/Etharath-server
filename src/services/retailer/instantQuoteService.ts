
import { assert } from "console"
import { InstantQuote } from "../../models/instantQuote"
import { IInstantQuote } from "../../types/instantQuote"
import { ProductStockVender } from "../../models/product"
import mongoose, { Mongoose, ObjectId } from "mongoose"
import { GetallArrgu } from "../../types/product"
import { lookup } from "dns"
import path from "path"
import { $ZodAny } from "zod/v4/core/schemas.cjs"


export const instantQuoteService = {


    CreateInstantQuote: (userId: any, data: IInstantQuote) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check is this products are available

                data.productDetail.forEach(async (product) => {

                    const productExist: any = await ProductStockVender.findById(product.productId)

                    if (!productExist) {

                        throw new Error(`Product not found`)
                    } else {

                        if (productExist?.status !== "Available") {
                            throw new Error(`Product is not available`)
                        }

                        if (productExist?.isSuspend) {
                            throw new Error(`Product is suspended`)
                        }

                    }
                })

                // create instant quote

                const instantQuoteData = new InstantQuote({
                    ...data,
                    quoteType: "instant",
                    createdBy: userId
                })
                const result = await instantQuoteData.save()

                resolve(result)


            } catch (error: any) {

                reject(error?.message)
            }
        })
    },

    CreateOfficialQuote: (userId: any, data: IInstantQuote) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check is this products are available

                data.productDetail.forEach((product) => {

                    const productExist: any = ProductStockVender.findById(product.productId)

                    if (!productExist) {

                        throw new Error(`Product not found`)
                    } else {

                        if (productExist?.status !== "Available") {
                            throw new Error(`Product is not available`)
                        }

                        if (productExist?.isSuspend) {
                            throw new Error(`Product is suspended`)
                        }

                    }
                })

                // create official quote

                const officialQuoteData = new InstantQuote({
                    ...data,
                    quoteType: "official",
                    createdBy: userId
                })
                const result = await officialQuoteData.save()

                resolve(result)


            } catch (error: any) {

                reject(error?.message)
            }
        })
    },

    getAllQuotes: (userId: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { createdBy: new mongoose.Types.ObjectId(userId) };

                if (data.filter) {

                    query.quoteType = data.filter
                }

                const skip = (data.page - 1) * data.limit;

                const pipeline = [
                    { $match: query },

                    // 1. Unwind productDetail array
                    {
                        $unwind: {
                            path: "$productDetail",
                            preserveNullAndEmptyArrays: true,
                        },
                    },

                    // 2. Lookup ProductStocksVendor
                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "productDetail.productId",
                            foreignField: "_id",
                            as: "stockDetails",
                        },
                    },
                    {
                        $unwind: {
                            path: "$stockDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },

                    // // 3. Lookup Product
                    {
                        $lookup: {
                            from: "products",
                            localField: "stockDetails.productId",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    {
                        $unwind: {
                            path: "$productDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },

                    // // 4. Lookup Brand
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    {
                        $unwind: {
                            path: "$brandDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },

                    // 5. Group back productDetail array
                    {
                        $group: {
                            _id: "$_id",
                            createdBy: { $first: "$createdBy" },
                            quoteDetails: { $first: "$quoteDetails" },
                            customerDetails: { $first: "$customerDetails" },
                            serviceDetails: { $first: "$serviceDetails" },
                            paymentDetails: { $first: "$paymentDetails" },
                            quoteType: { $first: "$quoteType" },
                            createdAt: { $first: "$createdAt" },
                            updatedAt: { $first: "$updatedAt" },

                            productDetail: {
                                $push: {
                                    productId: "$productDetail.productId",
                                    price: "$productDetail.price",
                                    quantity: "$productDetail.quantity",
                                    tax: "$productDetail.tax",
                                    totalAmount: "$productDetail.totalAmount",
                                    stockDetails: { $ifNull: ["$stockDetails", null] },
                                    productDetails: { $ifNull: ["$productDetails", null] },
                                    brandDetails: { $ifNull: ["$brandDetails", null] },
                                },
                            },
                        },
                    },
                ];


                const dataPipeline = [
                    ...pipeline,
                    { $skip: skip },
                    { $limit: data.limit },
                ];

                const countPipeline = [
                    ...pipeline,
                    { $count: "totalCount" },
                ];

                const [quotes, countResult] = await Promise.all([
                    InstantQuote.aggregate(dataPipeline),
                    InstantQuote.aggregate(countPipeline),
                ]);

                const totalCount = countResult.length > 0 ? countResult[0].totalCount : 0;

                const result = {
                    quotes,
                    totalCount,
                    currentPage: data.page,
                    totalPages: Math.ceil(totalCount / data.limit),
                };

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }
        })
    },

    getUserDetails: (userId: any) => {
        return new Promise(async (resolve, reject) => {

            try {

                const result = await InstantQuote.aggregate([
                    {
                        $match: {
                            createdBy: new mongoose.Types.ObjectId(userId)
                        }
                    },
                    {
                        $group: {
                            _id: "$createdBy",
                            customers: {
                                $addToSet: "$customerDetails"
                            }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            createdBy: "$_id",
                            customers: 1
                        }
                    }
                ]);

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }
        })
    }



}