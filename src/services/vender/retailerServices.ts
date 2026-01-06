
import { User } from "../../models/user"
import { Kyc } from "../../models/kyc"
import { GetallArrgu } from "../../types/product";
import { USER_ROLES } from "../../utils/constants";
import mongoose from "mongoose";




export const retailerServices = {

    getAllRetailers: async ({ search, status, limit, page }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {


                const query: any = { role: USER_ROLES.RETAILER, isAccount_deleted: false, isSuspend: false };


                if (search) {

                    query.$or = [
                        { userName: { $regex: search, $options: 'i' } },
                        { email: { $regex: search, $options: 'i' } },
                        { phoneNumber: { $regex: search, $options: 'i' } },
                    ]
                }

                if (status) {

                    query.status = status;
                }

                const skip = (page - 1) * limit;


                const pipeline: any[] = [
                    { $match: query },
                    { $sort: { createdAt: -1 } },
                    {
                        $lookup: {
                            from: "kycs",          // KYC collection name (check DB: usually 'kycs')
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycDetails"
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                ];


                const datapipeline: any = [...pipeline,
                { $skip: skip },
                { $limit: limit }
                ];

                const countpipeline: any = [...pipeline,
                { $count: "total" }
                ];

                const [users, totalCount] = await Promise.all([
                    User.aggregate(datapipeline),
                    User.aggregate(countpipeline)
                ]);

                const total = totalCount[0] ? totalCount[0].total : 0;

                resolve({

                    result: users,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Retailer fetched successfully",

                });

            } catch (error) {
                reject(error);
            }
        });
    },


    


    geRetaileriById: async (id: string) => {
        return new Promise(async (resolve, reject) => {
            try {


                const user = await User.aggregate([
                    {
                        $match: { _id: new mongoose.Types.ObjectId(id) }
                    },
                    {
                        $lookup: {
                            from: "kycs",          // KYC collection name (check DB: usually 'kycs')
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycDetails"
                        }
                    },
                    { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                ])



                resolve(user[0]);
            }

            catch (error) {
                reject(error);
            }
        });
    },

    



}