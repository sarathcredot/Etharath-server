
import { Order } from "../../models/order"



export const topServiceByRetailer = {

    getTopVendors: (limit = 10) => {
        return new Promise(async (resolve, reject) => {
            try {
                const result = await Order.aggregate([
                    {
                        $match: {
                            isDelated: false,
                            status: { $nin: ["cancelled", "deleted", "rejected"] }
                        }
                    },
                    {
                        $group: {
                            _id: "$vendorId",
                            totalOrders: { $sum: 1 },
                            totalQuantity: { $sum: "$quantity" },
                            totalAmount: { $sum: "$totalPrice" }
                        }
                    },
                    {
                        
                        $sort: { totalAmount: -1 }
                    },
                    {
                        $limit: limit
                    },
                    {
                        $lookup: {
                            from: "users",
                            localField: "_id",
                            foreignField: "_id",
                            as: "vendor"
                        }
                    },
                    {
                        $unwind: "$vendor"
                    },
                    {
                        $project: {
                            _id: 0,
                            vendorId: "$vendor._id",
                            vendorName: "$vendor.userName",
                            vendorEmail: "$vendor.email",
                            totalOrders: 1,
                            totalQuantity: 1,
                            totalAmount: 1
                        }
                    }
                ]);

                resolve(result);
            } catch (error: any) {
                reject(error?.message);
            }
        });
    }
}





