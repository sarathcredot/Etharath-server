
import { Order } from "../../models/order"






export const topServiceByVendor = {

    getTopRetailers: () => {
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
                        $unwind: "$retailer"
                    },
                    {
                        $project: {
                            _id: 0,
                            retailerId: "$retailer._id",
                            retailerName: "$retailer.userName",
                            retailerEmail: "$retailer.email",
                            totalOrders: 1,
                            totalQuantity: 1,
                            totalAmount: 1
                        }
                    }
                ]);

                resolve(result);
            } catch (error: any) {
                reject(error.message);
            }
        });
    }

}