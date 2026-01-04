
import { Order } from "../../models/order"






export const topServiceByVendor = {

    getTopRetailers: (limit=10) => {
        console.log({limit})
        return new Promise(async (resolve, reject) => {
            try {
                const result = await Order.aggregate([
                    {
                        $match: {
                            // isDelated: false,
                            status: { $nin: ["cancelled", "deleted", "rejected"] }
                        }
                    },
                    {
                        $group: {
                            _id: "$userId",
                            totalOrders: { $sum: 1 },
                            totalQuantity: { $sum: "$quantity" },
                            totalAmount: { $sum: "$totalPrice" }
                        }
                    },
                    {
                        $sort: { totalAmount: -1 }
                    },

                    {
                        $lookup: {
                            from: "users",
                            localField: "_id",
                            foreignField: "_id",
                            as: "retailer"
                        }
                    },
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycInfo"
                        }
                    },
                    {
                        $unwind: "$retailer"
                    },
                    {
                        $unwind: "$kycInfo"
                    },
                    {
                        $project: {
                            _id: 0,
                            retailerId: "$retailer._id",
                            retailerName: "$retailer.userName",
                            retailerEmail: "$retailer.email",
                            retailer:1,
                            kycInfo:1,
                            totalOrders: 1,
                            totalQuantity: 1,
                            totalAmount: 1
                        }
                    },
                    { $limit: limit }
                ]);

                resolve(result);
            } catch (error: any) {
                reject(error.message);
            }
        });
    }

}