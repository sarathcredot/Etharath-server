


import { ProductType, GetallArrgu, AccessRequesType, ProductStockVenderType } from "../../types/product"
import { Product, ProductStockVender } from "../../models/product"
import { StockStatus, VERIFY_STATUS } from "../../utils/constants"
import { Brand } from "../../models/brand";
import mongoose, { Schema, model, Document, ObjectId } from 'mongoose';
import { User } from "../../models/user";



export const salesAgentProductService = {

    getAllProduct: (salesAgentId: any, { search, page, limit, filter }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                const salesAgentDetails: any = await User.findById(salesAgentId)


                let query: any = { requestedBy: new mongoose.Types.ObjectId(salesAgentDetails.salesAgentOwner), status: StockStatus.AVAILABLE, isSuspend: false };

                const pipelineOld: any[] = [

                    { $match: query },

                    // product lookup

                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        // isVerified: VERIFY_STATUS.APPROVED,
                                        isSuspend: false
                                    }
                                }
                            ],
                            as: "productDetails"
                        }
                    },
                    { $unwind: "$productDetails" },

                    // brand lookup

                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

                    // attribute lookup

                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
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

                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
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
                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" },

                    // vendor  lookup

                    {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails",
                        },
                    },

                    { $unwind: "$vendorDetails" },

                    //  vendor location 

                    {
                        $lookup: {
                            from: "kycs", // your KYC collection
                            let: { vendorId: "$vendorDetails.createdBy" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$createdBy", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                                    }
                                },
                                { $project: { _id: 0, shop_location: 1, shop_name: 1, shop_photo_logo: 1, city: 1, post: 1, shop_address: 1 } } // select only need fields
                            ],
                            as: "kycDetails"
                        }
                    },

                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },


                    // warehouse lookup

                    {
                        $unwind: "$availableWarehouses"
                    },

                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$warehouseDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    {
                        $match: {
                            "warehouseDetails.issuspended": { $ne: true }
                        }
                    },

                    {
                        $lookup: {
                            from: "offers",
                            localField: "ProductOffer",
                            foreignField: "_id",
                            as: "productOfferDetails"
                        }
                    },

                    {
                        $unwind: { path: "$productOfferDetails", preserveNullAndEmptyArrays: true }
                    },

                ];


                const pipeline: any[] = [
                    { $match: query },

                    // ================= PRODUCT LOOKUP =================
                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        isSuspend: false
                                    }
                                }
                            ],
                            as: "productDetails"
                        }
                    },
                    { $unwind: "$productDetails" },

                    // ================= BRAND LOOKUP =================
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails"
                        }
                    },
                    { $unwind: "$brandDetails" },

                    // ================= ORIGIN LOOKUP =================
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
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

                    // ================= YEAR LOOKUP =================
                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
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

                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" },

                    // ================= VENDOR LOOKUP =================
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails"
                        }
                    },
                    { $unwind: "$vendorDetails" },

                    // ================= KYC LOOKUP =================
                    {
                        $lookup: {
                            from: "kycs",
                            let: { vendorId: "$vendorDetails._id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$vendorId"] }
                                    }
                                },
                                {
                                    $project: {
                                        _id: 0,
                                        shop_location: 1,
                                        shop_name: 1,
                                        shop_photo_logo: 1,
                                        city: 1,
                                        post: 1,
                                        shop_address: 1
                                    }
                                }
                            ],
                            as: "kycDetails"
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                    // ================= WAREHOUSE UNWIND =================
                    {
                        $unwind: "$availableWarehouses"
                    },

                    // ================= WAREHOUSE LOOKUP =================
                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
                            foreignField: "_id",
                            as: "warehouseDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$warehouseDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    // ================= WAREHOUSE FILTER =================
                    {
                        $match: {
                            "warehouseDetails.issuspended": { $ne: true }
                        }
                    },

                    // ================= OFFER LOOKUP =================
                    {
                        $lookup: {
                            from: "offers",
                            localField: "ProductOffer",
                            foreignField: "_id",
                            as: "productOfferDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$productOfferDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    },

                    // ================= FIX: BUILD WAREHOUSE OBJECT =================
                    {
                        $addFields: {
                            availableWarehouse: {
                                warehouseId: "$availableWarehouses.warehouseId",
                                stock: "$availableWarehouses.stock",
                                status: "$availableWarehouses.status",
                                warehouseDetails: "$warehouseDetails"
                            }
                        }
                    },

                    // ================= FIX: GROUP BACK =================
                    {
                        $group: {
                            _id: "$_id",

                            productId: { $first: "$productId" },
                            requestedBy: { $first: "$requestedBy" },

                            stock: { $first: "$stock" },
                            location: { $first: "$location" },
                            price_normal_customer: { $first: "$price_normal_customer" },
                            price_loyal_customer: { $first: "$price_loyal_customer" },
                            soldCount: { $first: "$soldCount" },

                            warranty_type: { $first: "$warranty_type" },
                            warrantyPeriod: { $first: "$warrantyPeriod" },
                            description: { $first: "$description" },

                            status: { $first: "$status" },
                            isSuspend: { $first: "$isSuspend" },
                            ProductOffer: { $first: "$ProductOffer" },

                            productDetails: { $first: "$productDetails" },
                            brandDetails: { $first: "$brandDetails" },
                            originDetails: { $first: "$originDetails" },
                            yearOfManufacturerDetails: { $first: "$yearOfManufacturerDetails" },
                            vendorDetails: { $first: "$vendorDetails" },
                            kycDetails: { $first: "$kycDetails" },
                            productOfferDetails: { $first: "$productOfferDetails" },

                            availableWarehouses: {
                                $push: "$availableWarehouse"
                            }
                        }
                    },

                    // ================= CLEAN NULL WAREHOUSES =================
                    {
                        $project: {
                            availableWarehouses: {
                                $filter: {
                                    input: "$availableWarehouses",
                                    as: "wh",
                                    cond: { $ne: ["$$wh.warehouseId", null] }
                                }
                            },
                            productId: 1,
                            requestedBy: 1,
                            stock: 1,
                            location: 1,
                            price_normal_customer: 1,
                            price_loyal_customer: 1,
                            soldCount: 1,
                            warranty_type: 1,
                            warrantyPeriod: 1,
                            description: 1,
                            status: 1,
                            isSuspend: 1,
                            ProductOffer: 1,
                            productDetails: 1,
                            brandDetails: 1,
                            originDetails: 1,
                            yearOfManufacturerDetails: 1,
                            vendorDetails: 1,
                            kycDetails: 1,
                            productOfferDetails: 1
                        }
                    }
                ];

                if (search) {
                    pipeline.push({
                        $match: {
                            "productDetails.productName": { $regex: search, $options: "i" }
                        }
                    });

                }


                if (filter?.brands && filter?.brands?.length > 0) {

                    const objectIds = filter.brands.map((id: string) => new mongoose.Types.ObjectId(id))
                    pipeline.push({
                        $match: {
                            "productDetails.brand": { $in: objectIds }
                        }
                    });
                }

                if (filter?.years && filter?.years?.length > 0) {

                    const objectIds = filter.years.map((id: string) => new mongoose.Types.ObjectId(id))
                    pipeline.push({
                        $match: {
                            "productDetails.yearOfManufacturer": { $in: objectIds }
                        }
                    });
                }

                if (filter?.location && filter?.location?.length > 0) {

                    pipeline.push({
                        $match: {
                            "kycDetails.shop_location": { $in: filter?.location }
                        }
                    })
                }


                if (filter?.lowToHigh) {
                    pipeline.push({ $sort: { price: 1 } });

                }

                if (filter?.highToLow) {
                    pipeline.push({ $sort: { price: -1 } });

                }

                if (filter?.lastUpdated) {

                    pipeline.push({ $sort: { updatedAt: -1 } });
                }

                if (filter?.bestselling) {

                    pipeline.push({ $sort: { soldCount: -1, createdAt: -1 } });
                }




                // const skip = (page - 1) * limit;

                const stockResult = ProductStockVender.aggregate([

                    ...pipeline,
                    {
                        $sort: {
                            "productDetails.priority": -1,
                            "brandDetails.priority": -1,
                            "originDetails.origin.priority": -1,
                            "yearOfManufacturerDetails.yearOfManufacturer.priority": -1,
                            createdAt: -1
                        }
                    },
                    // { $skip: skip },
                    { $limit: limit }

                ])



                const countPromise = ProductStockVender.aggregate([
                    ...pipeline,
                    { $count: "total" }
                ]);


                const [stocks, countResult] = await Promise.all([stockResult, countPromise]);
                const total = countResult[0]?.total || 0;

                resolve({
                    result: stocks,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Products fetched successfully",
                });




            } catch (error: any) {
                console.log(error)

                console.log(error.message)
                reject(error.message)
            }
        })
    },

    getAllMyProductForOrderCreate: (salesAgentId: any) => {

        return new Promise(async (resolve, reejct) => {

            try {

                const salesAgentDetails: any = await User.findById(salesAgentId)


                const query: any = { requestedBy: new mongoose.Types.ObjectId(salesAgentDetails?.salesAgentOwner), isSuspend: false }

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



    // getProductByID: (proId: string) => {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             const product = await Product.aggregate([
    //                 {
    //                     $match: { _id: new mongoose.Types.ObjectId(proId), isVerified: VERIFY_STATUS.APPROVED, isSuspend: false }
    //                 },
    //                 {
    //                     $lookup: {
    //                         from: "brands",
    //                         localField: "brand",
    //                         foreignField: "_id",
    //                         as: "brand"
    //                     }
    //                 },
    //                 {
    //                     $unwind: "$brand"
    //                 }
    //             ]);

    //             if (product.length === 0) {
    //                 return resolve(null);
    //             }

    //             resolve(product[0]);
    //         } catch (error) {
    //             reject(error);
    //         }
    //     });
    // },
    // productStockDetailsById: (proId: any, page: number, limit: number) => {


    //     return new Promise(async (resolve, reject) => {


    //         try {

    //             const skip = (page - 1) * limit;

    //             const productStock = await ProductStockVender.aggregate([

    //                 {
    //                     $match: { productId: new mongoose.Types.ObjectId(proId) }
    //                 },

    //                 {
    //                     $lookup: {
    //                         from: "users",
    //                         localField: "requestedBy",
    //                         foreignField: "_id",
    //                         as: "requestedBy"
    //                     }
    //                 },
    //                 {
    //                     $unwind: "$requestedBy"
    //                 },
    //                 {
    //                     $sort: { createdAt: -1 }
    //                 },
    //                 {
    //                     $skip: skip
    //                 },
    //                 {
    //                     $limit: limit
    //                 }
    //             ]);

    //             resolve(productStock);

    //         } catch (error: any) {

    //             reject(error);
    //         }
    //     })

    // }


    getStockById: (stockId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                // const pipeline: any[] = [

                //     { $match: { _id: new mongoose.Types.ObjectId(stockId) }},

                //     // product lookup

                //     {
                //         $lookup: {
                //             from: "products",
                //             let: { productId: "$productId" },
                //             pipeline: [
                //                 {
                //                     $match: {
                //                         $expr: { $eq: ["$_id", "$$productId"] },
                //                         isVerified: VERIFY_STATUS.APPROVED,
                //                         isSuspend: false
                //                     }
                //                 }
                //             ],
                //             as: "productDetails"
                //         }
                //     },
                //     { $unwind: "$productDetails" },

                //     // brand lookup

                //     {
                //         $lookup: {
                //             from: "brands",
                //             localField: "productDetails.brand",
                //             foreignField: "_id",
                //             as: "brandDetails",
                //         },
                //     },
                //     { $unwind: "$brandDetails" },

                //     // attribute lookup

                //     {
                //         $lookup: {
                //             from: "attributes",
                //             let: { originId: "$productDetails.origin" },
                //             pipeline: [
                //                 { $unwind: "$origin" },
                //                 {
                //                     $match: {
                //                         $expr: {
                //                             $and: [
                //                                 { $eq: ["$origin._id", "$$originId"] },
                //                                 { $eq: ["$origin.status", true] }
                //                             ]
                //                         }
                //                     }
                //                 },
                //                 { $project: { _id: 0, origin: 1 } }
                //             ],
                //             as: "originDetails"
                //         }
                //     },

                //     {
                //         $lookup: {
                //             from: "attributes",
                //             let: { yearId: "$productDetails.yearOfManufacturer" },
                //             pipeline: [
                //                 { $unwind: "$yearOfManufacturer" },
                //                 {
                //                     $match: {
                //                         $expr: {
                //                             $and: [
                //                                 { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                //                                 { $eq: ["$yearOfManufacturer.status", true] }
                //                             ]
                //                         }
                //                     }
                //                 },
                //                 { $project: { _id: 0, yearOfManufacturer: 1 } }
                //             ],
                //             as: "yearOfManufacturerDetails"
                //         }
                //     },

                //     { $unwind: "$originDetails" },
                //     { $unwind: "$yearOfManufacturerDetails" },

                //     // vendor  lookup

                //     {
                //         $lookup: {
                //             from: "users",
                //             localField: "requestedBy",
                //             foreignField: "_id",
                //             as: "vendorDetails",
                //         },
                //     },

                //     { $unwind: "$vendorDetails" },

                //     //  vendor location 

                //     {
                //         $lookup: {
                //             from: "kycs", // your KYC collection
                //             let: { vendorId: "$vendorDetails._id" },
                //             pipeline: [
                //                 {
                //                     $match: {
                //                         $expr: { $eq: ["$createdBy", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                //                     }
                //                 },
                //                 { $project: { _id: 0, shop_location: 1, shop_name: 1, shop_photo_logo: 1, city: 1, post: 1, shop_address: 1 } } // select only need fields
                //             ],
                //             as: "kycDetails"
                //         }
                //     },

                //     { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } }

                //     // warehouse lookup



                // ]


                const pipeline: any[] = [
                    { $match: { _id: new mongoose.Types.ObjectId(stockId) } },

                    // product lookup
                    {
                        $lookup: {
                            from: "products",
                            let: { productId: "$productId" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$productId"] },
                                        isVerified: VERIFY_STATUS.APPROVED,
                                        isSuspend: false,
                                    },
                                },
                            ],
                            as: "productDetails",
                        },
                    },
                    { $unwind: "$productDetails" },

                    {
                        $lookup: {
                            from: "offers",
                            localField: "ProductOffer",
                            foreignField: "_id",
                            as: "productOfferDetails"
                        }
                    },

                    {
                        $unwind: { path: "$productOfferDetails", preserveNullAndEmptyArrays: true }
                    },

                    // brand lookup
                    {
                        $lookup: {
                            from: "brands",
                            localField: "productDetails.brand",
                            foreignField: "_id",
                            as: "brandDetails",
                        },
                    },
                    { $unwind: "$brandDetails" },

                    // origin attribute lookup
                    {
                        $lookup: {
                            from: "attributes",
                            let: { originId: "$productDetails.origin" },
                            pipeline: [
                                { $unwind: "$origin" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$origin._id", "$$originId"] },
                                                { $eq: ["$origin.status", true] },
                                            ],
                                        },
                                    },
                                },
                                { $project: { _id: 0, origin: 1 } },
                            ],
                            as: "originDetails",
                        },
                    },

                    // yearOfManufacturer attribute lookup
                    {
                        $lookup: {
                            from: "attributes",
                            let: { yearId: "$productDetails.yearOfManufacturer" },
                            pipeline: [
                                { $unwind: "$yearOfManufacturer" },
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                                                { $eq: ["$yearOfManufacturer.status", true] },
                                            ],
                                        },
                                    },
                                },
                                { $project: { _id: 0, yearOfManufacturer: 1 } },
                            ],
                            as: "yearOfManufacturerDetails",
                        },
                    },

                    { $unwind: "$originDetails" },
                    { $unwind: "$yearOfManufacturerDetails" },

                    // vendor lookup
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "requestedBy",
                            foreignField: "createdBy",
                            as: "vendorDetails",
                        },
                    },
                    { $unwind: "$vendorDetails" },

                    // vendor KYC lookup
                    {
                        $lookup: {
                            from: "kycs", // your KYC collection
                            let: { vendorId: "$vendorDetails._id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$_id", "$$vendorId"] } // assuming KYC has a userId reference to vendor
                                    }
                                },
                                { $project: { _id: 0, shop_location: 1, shop_name: 1, shop_photo_logo: 1, city: 1, post: 1, shop_address: 1 } } // select only need fields
                            ],
                            as: "kycDetails"
                        }
                    },

                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },


                    // ✅ warehouse lookup (newly added)
                    {
                        $unwind: {
                            path: "$availableWarehouses",
                            preserveNullAndEmptyArrays: true,
                        },
                    },
                    {
                        $lookup: {
                            from: "warehouses",
                            localField: "availableWarehouses.warehouseId",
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
                        $match: {
                            $or: [
                                { "warehouseDetails.issuspended": { $ne: true } }, // only active warehouses
                                { warehouseDetails: { $eq: null } }, // also keep products if no warehouse
                            ],
                        },
                    },
                    {
                        $group: {
                            _id: "$_id",
                            productId: { $first: "$productId" },
                            requestedBy: { $first: "$requestedBy" },
                            productDetails: { $first: "$productDetails" },
                            brandDetails: { $first: "$brandDetails" },
                            originDetails: { $first: "$originDetails" },
                            yearOfManufacturerDetails: { $first: "$yearOfManufacturerDetails" },
                            vendorDetails: { $first: "$vendorDetails" },
                            kycDetails: { $first: "$kycDetails" },
                            availableWarehouses: {
                                $push: {
                                    warehouseId: "$availableWarehouses.warehouseId",
                                    stock: "$availableWarehouses.stock",
                                    warehouseDetails: "$warehouseDetails",
                                },
                            },
                        },
                    },
                    {
                        $addFields: {
                            totalActiveStock: {
                                $sum: "$availableWarehouses.stock",
                            },
                        },
                    },
                ];



                const result = await ProductStockVender.aggregate([...pipeline])
                console.log("res", result)
                resolve(result[0])

            } catch (error: any) {

                reject(error.message)
            }
        })

    },

};