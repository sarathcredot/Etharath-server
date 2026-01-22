

import { Blog } from "../models/blog"
import { Brand } from "../models/brand"
import { Offers } from "../models/offers"
import { Adds } from "../models/adds"
import { SubscriptionPlan } from "../models/subscription"
import { RoleType } from "../types/subscription"
import { Attributes } from "../models/attribute"
import { Otp } from "../models/otp"
import { genarateOtp } from "../utils/otp"
import { emailService } from "./emailService"
import { ProCategory } from "../models/productCategory"




export const commonService = {


    getAllOffers: async (priority: any) => {

        console.log({priority})
        try {
            let query = {};

            // Filter by priority if provided
            if (priority && priority.length > 0) {
                query = { priority: { $in: priority } };
            }

            const result = await Offers.find(query)
                .sort({ priority: 1 }); // ascending priority

            return result;
        } catch (error: any) {
            throw new Error(error.message);
        }
    },

    getAllBlogs: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.find()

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

                const result = await Brand.find({ isActive: true }).sort({ priority: 1 })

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

                if (type === "email") {

                    await emailService.sendNotificationEmail({
                        to: emailOrPhoneNumber,
                        subject: "Etarath - Email Verification OTP",
                        html: `
                      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
                        <h2 style="color: #1a73e8; text-align: center; margin-bottom: 20px;">Email Verification</h2>
                        <p style="font-size: 15px; line-height: 1.6;">
                          Hello, 
                          <br /><br />
                          We received a request to verify your email address. Please use the following one-time password (OTP) to complete the process:
                        </p>
                    
                        <div style="text-align: center; margin: 25px 0;">
                          <span style="display: inline-block; font-size: 22px; font-weight: bold; letter-spacing: 2px; color: #0f9d58; background: #e9f7ef; padding: 12px 25px; border-radius: 6px;">
                            ${otp}
                          </span>
                        </div>
                    
                        <p style="font-size: 15px; line-height: 1.6;">
                          This OTP will expire in <strong>10 minutes</strong>. 
                          If you did not request a password reset, please ignore this email — your account will remain secure.
                        </p>
                    
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />
                    
                        <p style="font-size: 13px; color: #555; text-align: center;">
                          Thank you,<br />
                          <strong>The Support Team</strong><br />
                          <span style="color: #1a73e8;">Etarath</span>
                        </p>
                      </div>
                    `

                    })
                }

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


    getAdds: () => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.find()

                reject(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    getAddById: (id: any) => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.findById(id)

                reject(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    getAllProductCategories: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const categories = await ProCategory.find();

                resolve(categories);

            } catch (error) {

                reject(error);
            }
        });
    }


}