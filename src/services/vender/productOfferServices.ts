

import { ProductOffer } from "../../models/productOffer"
import { ProductStockVender } from "../../models/product"
import { get } from "http";
import { GetallArrgu } from "../../types/product";
import { lookup } from "dns";
import mongoose from "mongoose";
import de from "zod/v4/locales/de.cjs";
import { USER_ROLES } from "../../utils/constants";


type OfferType = {

    offerName: string;
    description: string;
    offerType: "percentage" | "flat" | "buy-get";
    discountValue?: number;
    buyQuantity?: number;
    getQuantity?: number;
    minimumPurchaseAmount?: number;
    startDate: Date;
    endDate: Date;
    productId?: string;
}



export const productOfferServices = {


    createOffer: async (userData: any, data: OfferType) => {

        return new Promise(async (resolve, reject) => {

            try {


                let userId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    userId = userData?.vendorId
                } else {

                    userId = userData?._id
                }


                if (data.offerType === "buy-get") {

                    if (!data.buyQuantity || !data.getQuantity) {

                        throw new Error("Buy quantity and get quantity are required for buy-get offer type");

                    }

                }

                if (data.offerType === "percentage" || data.offerType === "flat") {

                    if (!data.discountValue) {

                        throw new Error("Discount value is required for percentage and flat offer types");

                    }

                    if (data.discountValue === 0) {

                        throw new Error(" Discount value must be greater than zero");
                    }



                }

                if (data.startDate >= data.endDate) {

                    throw new Error("End date must be greater than start date");

                }

                if (data.minimumPurchaseAmount && data.minimumPurchaseAmount < 0) {

                    throw new Error("Minimum purchase amount cannot be negative");

                }



                const offer = new ProductOffer({
                    createdBy: userId,
                    offerName: data.offerName,
                    description: data.description,
                    offerType: data.offerType,
                    discountValue: data.discountValue || null,
                    buyQuantity: data.buyQuantity || null,
                    getQuantity: data.getQuantity || null,
                    minimumPurchaseAmount: data.minimumPurchaseAmount || 0,
                    startDate: data.startDate,
                    endDate: data.endDate,
                });

                const savedOffer = await offer.save();

                if (data.productId) {

                    // Link offer to product

                    const productData = await ProductStockVender.findOne({ productId: data.productId });

                    if (!productData) {

                        throw new Error("Product not found");

                    }

                    productData.ProductOffer = savedOffer._id;

                    await productData.save();


                }
                resolve(savedOffer);

            } catch (error) {

                reject(error);

            }

        });
    },

    getAllOffers: async (userData: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                let userId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    userId = userData?.vendorId
                } else {

                    userId = userData?._id
                }


                const query: any = { createdBy: new mongoose.Types.ObjectId(userId), deleted: false };

                if (data.status) {

                    query.status = data.status;

                }

                if (data.search) {

                    query.offerName = { $regex: data.search, $options: "i" };
                }

                const skip = (data.page - 1) * data.limit;

                const pipeline = [

                    { $match: query },

                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "_id",
                            foreignField: "productOffer",
                            as: "productstock"
                        }
                    },
                    { $unwind: { path: "$productstock", preserveNullAndEmptyArrays: true } },

                    {
                        $lookup: {

                            from: "products",
                            localField: "productstock.productId",
                            foreignField: "_id",
                            as: "productDetails"
                        }
                    },
                    { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },

                    {
                        $project: {

                            offerName: 1,
                            description: 1,
                            offerType: 1,
                            discountValue: 1,
                            buyQuantity: 1,
                            getQuantity: 1,
                            minimumPurchaseAmount: 1,
                            startDate: 1,
                            endDate: 1,
                            status: 1,
                            productDetails: {
                                _id: 1,
                                productName: 1,

                            }
                        }
                    }

                ];


                const dataPipeline = [
                    ...pipeline,
                    { $skip: skip },
                    { $limit: data.limit }
                ];
                const countPipeline = [
                    ...pipeline,
                    { $count: "total" }
                ];

                const [offers, totalCountResult] = await Promise.all([

                    ProductOffer.aggregate(dataPipeline),
                    ProductOffer.aggregate(countPipeline)
                ]);

                const total = totalCountResult[0] ? totalCountResult[0].total : 0;

                resolve({
                    result: offers,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Offers fetched successfully",
                });


            } catch (error) {

                reject(error);

            }

        });

    },

    getOfferById: async (offerId: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const offer = await ProductOffer.aggregate([

                    { $match: { _id: new mongoose.Types.ObjectId(offerId) } },

                    {
                        $lookup: {
                            from: "productstocksvenders",
                            localField: "_id",
                            foreignField: "productOffer",
                            as: "productstock"
                        }
                    },
                    { $unwind: { path: "$productstock", preserveNullAndEmptyArrays: true } },

                    {
                        $lookup: {

                            from: "products",
                            localField: "productstock.productId",
                            foreignField: "_id",
                            as: "productDetails"
                        }
                    },
                    { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },

                    {
                        $project: {

                            offerName: 1,
                            description: 1,
                            offerType: 1,
                            discountValue: 1,
                            buyQuantity: 1,
                            getQuantity: 1,
                            minimumPurchaseAmount: 1,
                            startDate: 1,
                            endDate: 1,
                            status: 1,
                            productDetails: {
                                _id: 1,
                                productName: 1,

                            }
                        }
                    }

                ]);

                if (!offer[0]) {

                    throw new Error("Offer not found");

                }

                resolve(offer[0]);



            } catch (error) {

                reject(error);

            }

        });

    },

    deleteOffer: async (offerId: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const deletedOffer = await ProductOffer.findByIdAndUpdate(offerId, { deleted: true }, { new: true });

                if (!deletedOffer) {

                    throw new Error("Offer not found");

                }

                // Also remove offer reference from products

                await ProductStockVender.updateMany(

                    { ProductOffer: deletedOffer._id },

                    { $unset: { ProductOffer: "" } }

                );

                resolve({});

            } catch (error) {

                reject(error);

            }

        });

    },

    updateStatus: async (offerId: string, status: boolean) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedOffer = await ProductOffer.findByIdAndUpdate(offerId, { status }, { new: true });

                if (!updatedOffer) {

                    throw new Error("Offer not found");

                }

                resolve(updatedOffer);

            } catch (error) {

                reject(error);

            }

        });

    },


}