
import mongoose from "mongoose"
import { AgentAssignedUsers } from "../../models/salesAgentAssignedUsers"
import { GetallArrgu } from "../../types/product"
import { get } from "http"
import { User } from "../../models/user"
import { Order } from "../../models/order"
import { Claim } from "../../models/claim"





export const customerService = {


    getAllCustomers: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {
            try {


                const query: any = { salesAgentId: new mongoose.Types.ObjectId(userId) }

                const search = data?.search?.trim();


                const results = await AgentAssignedUsers.aggregate([
                    { $match: query },
                    { $unwind: "$assignedUsers" },
                    {
                        $lookup: {
                            from: "users",
                            localField: "assignedUsers.userId",
                            foreignField: "_id",
                            as: "customerDetails"
                        }
                    },
                    ...(search
                        ? [
                            {
                                $match: {
                                    "customerDetails.fullName": {
                                        $regex: search,
                                        $options: "i"
                                    }
                                }
                            }
                        ]
                        : []),

                    { $unwind: { path: "$customerDetails", preserveNullAndEmptyArrays: true } },


                    {
                        $lookup: {
                            from: "kycs",
                            localField: "customerDetails._id",
                            foreignField: "createdBy",
                            as: "kycDetails"
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },


                ])

                resolve(results)


            } catch (error: any) {

                reject(error)
            }
        })
    },

    getCustomerDetails: (userId: any, customerId: any) => {

        return new Promise(async (resolve, reject) => {
            try {


                // cutomer details

                const customerDetails = await User.aggregate([

                    { $match: { _id: new mongoose.Types.ObjectId(customerId) } },

                    {
                        $lookup: {
                            from: "kycs",
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycDetails"
                        }
                    },
                    {
                        $unwind: {
                            path: "$kycDetails",
                            preserveNullAndEmptyArrays: true
                        }
                    }
                ])

                // find order and claim counts

                const orderCounts = await Order.countDocuments({ userId: new mongoose.Types.ObjectId(customerId) })
                const claimCounts = await Claim.countDocuments({ userId: new mongoose.Types.ObjectId(customerId) })


                resolve({
                    customerDetails: customerDetails[0],
                    orderCounts: orderCounts || 0,
                    claimCounts: claimCounts || 0
                })


            } catch (error: any) {


                reject(error.message)
            }
        })
    }

}