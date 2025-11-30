

import { Blog } from "../models/blog"
import { Brand } from "../models/brand"
import { Offers } from "../models/offers"
import { SubscriptionPlan } from "../models/subscription"
import { RoleType } from "../types/subscription"
import { Attributes } from "../models/attribute"
import { Otp } from "../models/otp"
import { genarateOtp } from "../utils/otp"



export const commonService = {


    getAllOffers: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.find()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllBlogs: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Offers.find()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    // get all subscription plans. 

    getAllSubscriptionPlans: (role: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubscriptionPlan.find({ role: role })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })

    },


    // get all brands

    getAllBrands: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Brand.find().sort({ priority: 1 })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    // get all attributes

    getAllAttributes: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Attributes.aggregate(

                    [{
                        $project: {
                            origin: {
                                $filter: {
                                    input: "$origin",
                                    as: "item",
                                    cond: { $eq: ["$$item.status", true] },
                                },
                            },
                            yearOfManufacturer: {
                                $filter: {
                                    input: "$yearOfManufacturer",
                                    as: "item",
                                    cond: { $eq: ["$$item.status", true] },
                                },
                            },
                        },
                    }]

                )

                resolve(result[0])

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    phoneNumerAndEmailOtpRequest: (emailOrPhoneNumber: string, type: string) => {

        return new Promise(async (resolve, reject) => {

            try {


                await Otp.deleteOne({ emailOrPhoneNumber: emailOrPhoneNumber })

                const otp = genarateOtp()
                const expiresAt = new Date();
                expiresAt.setMinutes(expiresAt.getMinutes() + 10);

                const final = new Otp({ otp: otp, emailOrPhoneNumber: emailOrPhoneNumber, expiresAt: expiresAt })
                await final.save()

                // check is type email or phone number send otp accordingly

                resolve({})

            } catch (error: any) {
                reject(error.message);
            }
        });
    },

    phoneNumerAndEmailOtpverify: (emailOrPhoneNumber: string, otp: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const record: any = await Otp.findOne({ emailOrPhoneNumber: emailOrPhoneNumber, otp: otp })

                if (!record) {
                    throw new Error("Invalid OTP");
                }

                const currentTime = new Date();

                if (record.expiresAt < currentTime) {
                    throw new Error("OTP has expired");
                }

                // OTP is valid
                await Otp.deleteOne({ _id: record._id })

                resolve({})

            } catch (error: any) {
                reject(error.message);
            }
        });
    },


}