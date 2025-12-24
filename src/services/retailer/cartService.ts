
import { CartModel } from "../../models/cart"
import { AddtoCart } from "../../types/cart"
import { ProductStockVender } from "../../models/product"
import mongoose, { ObjectId } from "mongoose"




export const cartService = {


    addToCart: async (cartData: AddtoCart) => {

        return new Promise(async (resolve, reject) => {

            try {
                // check this user already has a cart
                const existingCart = await CartModel.findOne({ userId: cartData.userId });
                if (existingCart) {

                    for (let item of cartData.data) {
                        const productIndex = existingCart.products.findIndex(
                            (p: any) => p.stockId.toString() === item.stockId.toString()
                        );

                        if (productIndex > -1) {
                            // If product exists, increase quantity
                            existingCart.products[productIndex].quantity += 1;
                        } else {
                            // If not exists, push new product
                            existingCart.products.push({ stockId: item.stockId, warehouseId: item.warehouseId, quantity: 1 });
                        }
                    }

                    const result = await existingCart.save();

                    // find user cart total ammount

                    if (result) {

                        const finalResult = await findCartTotalAmount(result)
                        resolve(finalResult)
                    }
                } else {

                    // create a cart for user

                    const newCart = {
                        userId: cartData.userId,
                        products: cartData.data.map((item) => ({
                            stockId: item.stockId,
                            warehouseId: item.warehouseId,
                            quantity: 1
                        })),
                    }

                    const final = new CartModel(newCart)
                    const result = await final.save();

                    if (result) {

                        const finalResult = await findCartTotalAmount(result)
                        resolve(finalResult)
                    }

                }

            } catch (error: any) {

                reject(error.message);
            }
        })
    },



    //     return new Promise(async (resolve, reject) => {

    //         try {

    //             const result = await CartModel.aggregate([
    //                 {
    //                     $match: { userId: userId }
    //                 },
    //                 {
    //                     $lookup: {
    //                         from: "productstockvenders",
    //                         localField: "products.stockId",
    //                         foreignField: "_id",
    //                         as: "productDetails"
    //                     }
    //                 },
    //                 {
    //                     $unwind: "$productDetails"
    //                 }
    //             ])

    //             // find user Cart totalAmount




    //             resolve(result)

    //         } catch (error: any) {

    //             reject(error.message)
    //         }
    //     })
    // },

    // getUserAllCartItems: async (userId: any) => {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             const result = await CartModel.aggregate([
    //                 {
    //                     $match: { userId: new mongoose.Types.ObjectId(userId) }
    //                 },
    //                 {
    //                     $unwind: "$products"
    //                 },
    //                 {
    //                     $lookup: {
    //                         from: "productstocksvenders",
    //                         localField: "products.stockId",
    //                         foreignField: "_id",
    //                         as: "stockDetails"
    //                     }
    //                 },
    //                 {
    //                     $lookup: {
    //                         from: "products",
    //                         localField: "stockDetails.productId",
    //                         foreignField: "_id",
    //                         as: "productDetails"
    //                     }
    //                 },
    //                 {
    //                     $unwind: "$productDetails"
    //                 },
    //                 {
    //                     $lookup: {
    //                         from: "brands",
    //                         localField: "productDetails.brand",
    //                         foreignField: "_id",
    //                         as: "brandDetails"
    //                     }
    //                 },
    //                 {
    //                     $unwind: "$brandDetails"
    //                 },
    //                 {
    //                     $unwind: "$stockDetails"
    //                 },
    //                 {
    //                     $addFields: {
    //                         itemTotal: { $multiply: ["$products.quantity", "$stockDetails.price_normal_customer"] }
    //                     }
    //                 },
    //                 {
    //                     $group: {
    //                         _id: "$_id",
    //                         userId: { $first: "$userId" },
    //                         products: {
    //                             $push: {
    //                                 stockId: "$products.stockId",
    //                                 warehouseId: "$products.warehouseId",
    //                                 quantity: "$products.quantity",
    //                                 stockDetails: "$stockDetails",
    //                                 productDetails: "$productDetails",
    //                                 brandDetails: "$brandDetails",
    //                                 itemTotal: "$itemTotal"
    //                             }
    //                         },
    //                         totalAmount: { $sum: "$itemTotal" }
    //                     }
    //                 }
    //             ]);

    //             resolve(result[0] || { products: [], totalAmount: 0 });

    //         } catch (error: any) {

    //             reject(error.message);
    //         }
    //     });
    // },

    getUserAllCartItems: async (userId: string) => {
        try {
            const cart = await CartModel.aggregate([
                /* 1️⃣ Match user cart */
                {
                    $match: {
                        userId: new mongoose.Types.ObjectId(userId)
                    }
                },

                /* 2️⃣ Unwind cart products */
                { $unwind: "$products" },

                /* 3️⃣ Stock details */
                {
                    $lookup: {
                        from: "productstocksvenders",
                        localField: "products.stockId",
                        foreignField: "_id",
                        as: "stockDetails"
                    }
                },
                { $unwind: "$stockDetails" },

                /* 4️⃣ Product details */
                {
                    $lookup: {
                        from: "products",
                        localField: "stockDetails.productId",
                        foreignField: "_id",
                        as: "productDetails"
                    }
                },
                { $unwind: "$productDetails" },

                /* 5️⃣ Brand details */
                {
                    $lookup: {
                        from: "brands",
                        localField: "productDetails.brand",
                        foreignField: "_id",
                        as: "brandDetails"
                    }
                },
                { $unwind: "$brandDetails" },

                /* 6️⃣ Offer details */
                {
                    $lookup: {
                        from: "productoffers",
                        localField: "stockDetails.ProductOffer",
                        foreignField: "_id",
                        as: "offerDetails"
                    }
                },
                {
                    $unwind: {
                        path: "$offerDetails",
                        preserveNullAndEmptyArrays: true
                    }
                },

                /* 7️⃣ Customer type PER VENDOR */
                {
                    $lookup: {
                        from: "customerofvendors",
                        let: {
                            vendorId: "$productDetails.vendorId",
                            customerId: "$userId"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$vendorId", "$$vendorId"] },
                                            { $eq: ["$customerId", "$$customerId"] }
                                        ]
                                    }
                                }
                            },
                            {
                                $project: {
                                    typweOfCustomer: 1,
                                    _id: 0
                                }
                            }
                        ],
                        as: "customerTypeData"
                    }
                },

                /* 8️⃣ Resolve customer type */
                {
                    $addFields: {
                        customerType: {
                            $ifNull: [
                                { $arrayElemAt: ["$customerTypeData.typweOfCustomer", 0] },
                                "normal"
                            ]
                        }
                    }
                },

                /* 9️⃣ Select base price */
                {
                    $addFields: {
                        basePrice: {
                            $cond: [
                                { $eq: ["$customerType", "loyal"] },
                                "$stockDetails.price_loyal_customer",
                                "$stockDetails.price_normal_customer"
                            ]
                        }
                    }
                },

                /* 🔟 Apply percentage / flat offer */
                {
                    $addFields: {
                        finalPrice: {
                            $cond: [
                                { $eq: ["$offerDetails.offerType", "percentage"] },
                                {
                                    $subtract: [
                                        "$basePrice",
                                        {
                                            $multiply: [
                                                "$basePrice",
                                                { $divide: ["$offerDetails.discountValue", 100] }
                                            ]
                                        }
                                    ]
                                },
                                {
                                    $cond: [
                                        { $eq: ["$offerDetails.offerType", "flat"] },
                                        {
                                            $max: [
                                                { $subtract: ["$basePrice", "$offerDetails.discountValue"] },
                                                0
                                            ]
                                        },
                                        "$basePrice"
                                    ]
                                }
                            ]
                        }
                    }
                },

                /* 1️⃣1️⃣ Buy-Get free quantity */
                {
                    $addFields: {
                        freeQuantity: {
                            $cond: [
                                { $eq: ["$offerDetails.offerType", "buy-get"] },
                                {
                                    $multiply: [
                                        {
                                            $floor: {
                                                $divide: [
                                                    "$products.quantity",
                                                    "$offerDetails.buyQuantity"
                                                ]
                                            }
                                        },
                                        "$offerDetails.getQuantity"
                                    ]
                                },
                                0
                            ]
                        }
                    }
                },

                /* 1️⃣2️⃣ Item total (free qty NOT counted) */
                {
                    $addFields: {
                        itemTotal: {
                            $multiply: ["$products.quantity", "$finalPrice"]
                        }
                    }
                },

                /* 1️⃣3️⃣ Group back to cart */
                {
                    $group: {
                        _id: "$_id",
                        userId: { $first: "$userId" },
                        products: {
                            $push: {
                                stockId: "$products.stockId",
                                warehouseId: "$products.warehouseId",
                                quantity: "$products.quantity",
                                freeQuantity: "$freeQuantity",
                                customerType: "$customerType",
                                basePrice: "$basePrice",
                                finalPrice: "$finalPrice",
                                itemTotal: "$itemTotal",
                                offerApplied: {
                                    $cond: [{ $ifNull: ["$offerDetails", false] }, true, false]
                                },
                                offerDetails: "$offerDetails",
                                stockDetails: "$stockDetails",
                                productDetails: "$productDetails",
                                brandDetails: "$brandDetails"
                            }
                        },
                        totalAmount: { $sum: "$itemTotal" }
                    }
                }
            ]);

            return cart[0] || { products: [], totalAmount: 0 };

        } catch (error: any) {
            throw new Error(error.message);
        }
    },

    incrementCartItemQuantity: async (userId: ObjectId, stockId: ObjectId) => {

        return new Promise(async (resolve, reject) => {


            try {

                const updatedCart = await CartModel.findOneAndUpdate(
                    { userId: userId, "products.stockId": stockId },
                    { $inc: { "products.$.quantity": 1 } },
                    { new: true }
                );

                if (!updatedCart) {

                    throw new Error("Failed to increment cart item quantity");

                } else {

                    resolve(updatedCart);
                }

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    decrementCartItemQuantity: async (userId: ObjectId, stockId: ObjectId) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedCart = await CartModel.findOneAndUpdate(
                    { userId: userId, "products.stockId": stockId },
                    { $inc: { "products.$.quantity": -1 } },
                    { new: true }
                );

                if (updatedCart) {
                    // Find the product inside the cart
                    const product = updatedCart.products.find(item => item.stockId === stockId);

                    if (product && product.quantity <= 0) {
                        await CartModel.updateOne(
                            { userId: userId },
                            { $pull: { products: { stockId: stockId } } }
                        );
                    }
                }

                if (!updatedCart) {

                    throw new Error("Failed to decrement cart item quantity");

                } else {

                    resolve(updatedCart);
                }

            } catch (error: any) {

                reject(error.message)
            }

        })
    },

    deleteCartItem: async (userId: ObjectId, stockId: ObjectId) => {

        return new Promise(async (resolve, reject) => {

            try {

                await CartModel.updateOne(
                    { userId: userId },
                    { $pull: { products: { stockId: stockId } } }
                );

                resolve("item deleted successfully");

            } catch (error: any) {

                reject(error.message)

            }
        })
    },


}

// helper function

const findCartTotalAmount = async (result: any) => {

    try {
        if (result) {

            let totalAmount = 0

            for (let item of result.products) {

                const productDetails: any = await ProductStockVender.findById({ _id: item.stockId })

                const total = item.quantity * productDetails.price
                totalAmount += total
            }

            return {
                cartData: result,
                totalAmount
            }

        }


    } catch (error: any) {

        throw new Error(error.message)
    }

}
