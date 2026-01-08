
import mongoose from "mongoose";
import { Order } from "../../models/order"
import { User } from "../../models/user";
import { USER_ROLES } from "../../utils/constants";






export const topServiceByVendor = {

    getTopRetailers: (limit = 10, sort: any, search: any, location: string[]) => {
        return new Promise(async (resolve, reject) => {
            try {
                const sortDir = sort === "low" ? 1 : -1; // highy / low

                const pipeline: any[] = [
                    // ✅ start from users (all retailers)
                    {
                        $match: {
                            role: USER_ROLES.RETAILER, // change if your field is different
                            isAccount_deleted: { $ne: true }, // optional
                        },
                    },

                    // KYC
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycInfo",
                        },
                    },
                    { $unwind: { path: "$kycInfo", preserveNullAndEmptyArrays: true } },
                ];

                // 🔍 search by kyc shop_location
                if (search && String(search).trim()) {
                    const q = String(search).trim();
                    pipeline.push({
                        $match: {
                            $or: [
                                { userName: { $regex: q, $options: "i" } }, // ✅ first priority
                                { "kycInfo.shop_location": { $regex: q, $options: "i" } }
                            ],
                        },
                    });
                }

                // Orders stats for each retailer (0 if none)
                pipeline.push(
                    {
                        $lookup: {
                            from: "orders",
                            let: { uid: "$_id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$userId", "$$uid"] },
                                        status: { $nin: ["cancelled", "deleted", "rejected"] },
                                    },
                                },
                                {
                                    $group: {
                                        _id: "$userId",
                                        totalOrders: { $sum: 1 },
                                        totalQuantity: { $sum: "$quantity" },
                                        totalAmount: { $sum: "$totalPrice" },
                                    },
                                },
                            ],
                            as: "orderStats",
                        },
                    },
                    { $unwind: { path: "$orderStats", preserveNullAndEmptyArrays: true } },

                    // ✅ sort by amount (0 for no orders)
                    { $sort: { "orderStats.totalAmount": sortDir } },

                    // output
                    {
                        $project: {
                            _id: 0,
                            retailerId: "$_id",
                            retailerName: "$userName",
                            retailerEmail: "$email",
                            retailer: "$$ROOT",
                            kycInfo: 1,
                            totalOrders: { $ifNull: ["$orderStats.totalOrders", 0] },
                            totalQuantity: { $ifNull: ["$orderStats.totalQuantity", 0] },
                            totalAmount: { $ifNull: ["$orderStats.totalAmount", 0] },
                        },
                    },

                    { $limit: Number(limit) || 10 }
                );

                if (Array.isArray(location) && location.length) {
                    const locs = location
                        .map(x => String(x).trim())
                        .filter(Boolean);

                    if (locs.length) {
                        pipeline.push({
                            $match: {
                                "kycInfo.shop_location": {
                                    $in: locs.map(l => new RegExp(l, "i")),
                                },
                            },
                        });
                    }
                }

                const result = await User.aggregate(pipeline);
                resolve(result);
            } catch (error: any) {
                reject(error?.message || error);
            }
        });
    },


    geRetaileriById: async (id: any) => {
        try {
            const retailerId = new mongoose.Types.ObjectId(id);

            const result = await User.aggregate([
                { $match: { _id: retailerId } },

                // -------------------- KYC --------------------
                {
                    $lookup: {
                        from: "kycs",
                        localField: "_id",
                        foreignField: "createdBy",
                        as: "kycInfo",
                    },
                },
                { $unwind: { path: "$kycInfo", preserveNullAndEmptyArrays: true } },

                // -------------------- Orders stats --------------------
                {
                    $lookup: {
                        from: "orders",
                        let: { uid: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: { $eq: ["$userId", "$$uid"] },
                                    status: { $nin: ["cancelled", "deleted", "rejected"] },
                                },
                            },
                            {
                                $group: {
                                    _id: "$userId",
                                    totalOrders: { $sum: 1 },
                                    totalQuantity: { $sum: "$quantity" },
                                    totalAmount: { $sum: "$totalPrice" },
                                },
                            },
                        ],
                        as: "orderStats",
                    },
                },
                { $unwind: { path: "$orderStats", preserveNullAndEmptyArrays: true } },

                // -------------------- Priority + Brand details --------------------
                {
                    $lookup: {
                        from: "priorities", //  
                        localField: "_id",
                        foreignField: "userId",
                        as: "priority",
                    },
                },
                { $unwind: { path: "$priority", preserveNullAndEmptyArrays: true } },


                {
                    $lookup: {
                        from: "brands",
                        localField: "priority.brands.brandId",
                        foreignField: "_id",
                        as: "priorityBrandDetails",
                    },
                },


                {
                    $lookup: {
                        from: "brands",
                        localField: "priority.authorised_brands.brandId",
                        foreignField: "_id",
                        as: "priorityAuthorisedBrandDetails",
                    },
                },


                {
                    $addFields: {
                        "priority.brands": {
                            $map: {
                                input: { $ifNull: ["$priority.brands", []] },
                                as: "b",
                                in: {
                                    brandId: "$$b.brandId",
                                    brand: {
                                        $first: {
                                            $filter: {
                                                input: "$priorityBrandDetails",
                                                as: "bd",
                                                cond: { $eq: ["$$bd._id", "$$b.brandId"] },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                        "priority.authorised_brands": {
                            $map: {
                                input: { $ifNull: ["$priority.authorised_brands", []] },
                                as: "ab",
                                in: {
                                    brandId: "$$ab.brandId",
                                    brand: {
                                        $first: {
                                            $filter: {
                                                input: "$priorityAuthorisedBrandDetails",
                                                as: "abd",
                                                cond: { $eq: ["$$abd._id", "$$ab.brandId"] },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },


                {
                    $project: {
                        priorityBrandDetails: 0,
                        priorityAuthorisedBrandDetails: 0,
                    },
                },

                // -------------------- Final response shape --------------------
                {
                    $project: {
                        _id: 0,
                        retailerId: "$_id",
                        retailer: "$$ROOT",
                        kycInfo: 1,
                        priority: 1,
                        totalOrders: { $ifNull: ["$orderStats.totalOrders", 0] },
                        totalQuantity: { $ifNull: ["$orderStats.totalQuantity", 0] },
                        totalAmount: { $ifNull: ["$orderStats.totalAmount", 0] },
                    },
                },
            ]);

            return result?.[0] || null;
        } catch (error: any) {
            throw new Error(error?.message || error);
        }
    },



}