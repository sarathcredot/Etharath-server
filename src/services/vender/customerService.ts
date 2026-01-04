

import mongoose from "mongoose";
import { CustomerOfVendor } from "../../models/customerOfVendor"
import { GetallArrgu } from "../../types/product"
import { USER_ROLES } from "../../utils/constants";





export const vendorCustomerService = {


    addCustomer: async (userData: any, customerId: string, typeOfCustomer: string) => {

        return new Promise(async (resolve, reject) => {
            try {


                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }

                const existingRecord = await CustomerOfVendor.findOne({
                    vendorId,
                    customerId
                });

                if (existingRecord) {

                    throw new Error("Customer already exists for this vendor");
                }

                const newCustomer = new CustomerOfVendor({
                    vendorId,
                    customerId,
                    typweOfCustomer: typeOfCustomer
                });

                const savedCustomer = await newCustomer.save();
                resolve(savedCustomer);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },

    getCustomersByVendor: async (userData: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {


                let vendorId

                if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    vendorId = userData?.vendorId
                } else {

                    vendorId = userData?._id
                }



                const query: any = { vendorId : new mongoose.Types.ObjectId(vendorId) };
                const skip = (data.page - 1) * data.limit;

                const basePipeline: any[] = [
                    { $match: query },

                    {
                        $lookup: {
                            from: "users",
                            localField: "customerId",
                            foreignField: "_id",
                            as: "userDetails",
                        }
                    },
                    {
                        $lookup: {
                            from: "temporaryusers",
                            localField: "customerId",
                            foreignField: "_id",
                            as: "tempUserDetails",
                        }
                    },
                    {
                        $addFields: {
                            userDetails: {
                                $cond: {
                                    if: { $gt: [{ $size: "$userDetails" }, 0] },
                                    then: { $arrayElemAt: ["$userDetails", 0] },
                                    else: { $arrayElemAt: ["$tempUserDetails", 0] }
                                }
                            }
                        }
                    },
                ];

                // Add search if exists
                if (data.search) {
                    basePipeline.push({
                        $match: {
                            "userDetails.userName": {
                                $regex: data.search,
                                $options: "i"
                            }
                        }
                    });
                }

                // For customers result (with skip & limit)
                const dataPipeline = [
                    ...basePipeline,
                    { $skip: skip },
                    { $limit: data.limit }
                ];

                // For total count (no skip & limit)
                const totalPipeline = [
                    ...basePipeline,
                    { $count: "total" }
                ];

                const [customers, totalResult] = await Promise.all([
                    CustomerOfVendor.aggregate(dataPipeline),
                    CustomerOfVendor.aggregate(totalPipeline)
                ]);

                const total = totalResult[0]?.total || 0;



                resolve({
                    result: customers,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Customers fetched successfully",
                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    getCustomerDetailsById: async (customerId: string) => {
        return new Promise(async (resolve, reject) => {
            try {

                const query: any = { customerId };
                const customer = await CustomerOfVendor.aggregate([
                    { $match: query },
                    {
                        $lookup: {
                            from: "users",
                            localField: "userId",
                            foreignField: "_id",
                            as: "userDetails",
                        }
                    },
                    {
                        $lookup: {
                            from: "temporaryusers",
                            localField: "userId",
                            foreignField: "_id",
                            as: "tempUserDetails",
                        }
                    },
                    {
                        $addFields: {
                            userDetails: {
                                $cond: {
                                    if: { $gt: [{ $size: "$userDetails" }, 0] },
                                    then: { $arrayElemAt: ["$userDetails", 0] },
                                    else: { $arrayElemAt: ["$tempUserDetails", 0] }
                                }
                            }
                        }
                    },

                ])

                if (!customer) {
                    throw new Error("Customer not found");
                }

                resolve(customer[0]);

            } catch (error: any) {

                reject(error.message);
            }
        });
    },



}