
import { User } from "../models/user"
import { IcreatePriorty, UserReqType } from "../types/userTypes"
import { SupportRequest } from "../models/support"
import { create } from "domain"
import { emailService } from "./emailService"
import { Priority } from "../models/priority"
import { SubOrder } from "../models/subscriptionOrdes"
import { SubscriptionPlan } from "../models/subscription"
import mongoose from "mongoose"


export type RequestDataType = {

    working_email: string,
    contact_number: string,
    subject: string,
    description?: string



}


export const userService = {

    getProfile: (id: any) => {


        return new Promise(async (resolve, reejct) => {

            try {

                const result = await User.findById({ _id: id })

                resolve(result)

            } catch (error: any) {

                reejct(error.message)
            }
        })
    },

    createAUser: async (data: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const checkAccountDetialExist = await User.findOne({
                    $or: [
                        // { email: data?.email },
                        { phoneNumber: data?.phoneNumber }
                    ]
                });

                if (checkAccountDetialExist) {

                    throw new Error("User already exists with this email or phone number");
                }

                const createUser = new User({
                    ...data,
                    role: data?.role,
                    isSuspend: false
                });

                const user = await createUser.save();

                console.log("user created")

                await emailService.sendNotificationEmail({
                    to: user?.email,
                    subject: "Welcome to Etarath – Your Account  Has Been Successfully Created",
                    html: `<!DOCTYPE html>
                        <html>
                        
                        <head>
                            <meta charset="UTF-8">
                            <title>Welcome to Etarath</title>
                        </head>
                        
                        <body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif;">
                        
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
                                <tr>
                                    <td align="center">
                        
                                        <table width="600" cellpadding="0" cellspacing="0"
                                            style="background:#ffffff; border-radius:8px; overflow:hidden;">
                        
                                            <!-- Header -->
                                            <tr>
                                                <td style="background:#FF600F; padding:20px; text-align:center;">
                                                    <h2 style="margin:0; color:#000000; font-size:22px;">Welcome to Etarath</h2>
                                                </td>
                                            </tr>
                        
                                            <!-- Body Content -->
                                            <tr>
                                                <td style="padding:25px 30px; color:#333333; font-size:15px; line-height:1.6;">
                        
                                                    <p>Dear <strong>${user?.userName}</strong>,</p>
                        
                                                    <p>
                                                        We are pleased to inform you that your <strong>Etarath</strong> account has been
                                                        successfully
                                                        created by our admin team.
                                                    </p>
                        
                                                    <p>
                                                        You can now log in to your dashboard and start exploring our B2B tyre trading platform.
                                                    </p>
                        
                                                    <h3 style="font-size:16px; margin-top:20px;">Your Login Details:</h3>
                        
                                                   
                                                    <p><strong>Registered phoneNumber:</strong> ${user?.phoneNumber}</p>
                                                    
                        
                                                    <p style="margin-top:20px;">
                                                        If you have any questions or need assistance, feel free to contact our support team.
                                                    </p>
                        
                                                    <p>
                                                        Welcome to Etarath!<br>
                                                        <strong>Team Etarath</strong>
                                                    </p>
                        
                                                </td>
                                            </tr>
                        
                                            <!-- Footer -->
                                            <tr>
                                                <td style="background:#f7f8fa; padding:12px; text-align:center; font-size:12px; color:#777;">
                                                    © 2025 Etarath. All rights reserved.
                                                </td>
                                            </tr>
                        
                                        </table>
                        
                                    </td>
                                </tr>
                            </table>
                        
                        </body>
                        
                        </html>`
                })

                resolve(user)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    updateProfile: (id: any, data: UserReqType) => {


        return new Promise(async (resolve, reejct) => {

            try {

                const result = await User.findByIdAndUpdate({ _id: id }, {

                    $set: {

                        ...data
                    }
                },
                    {
                        new: true
                    }
                )

                resolve(result)

            } catch (error: any) {

                reejct(error.message)
            }
        })
    },

    updateProfileSalesAgent: (id: any, data: any) => {


        return new Promise(async (resolve, reejct) => {

            try {

                const result = await User.findByIdAndUpdate({ _id: id }, {

                    $set: {

                        userName:data.userName,
                        email:data.email,
                        imgUrl:data.imgUrl
                    }
                },
                    {
                        new: true
                    }
                )

                resolve(result)

            } catch (error: any) {

                reejct(error.message)
            }
        })
    },

    getPriority: async (userId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const priority = await Priority.findOne({ userId })

                    .populate("brands.brandId", "name")
                    .populate("authorised_brands.brandId", "name");

                resolve(priority);

            } catch (error) {

                reject(error);
            }
        });
    },


    updatePriority: async (userId: any, data: IcreatePriorty) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedPriority = await Priority.findOneAndUpdate(
                    { userId },
                    { $set: data },
                    { new: true, upsert: true }
                );

                resolve(updatedPriority);

            } catch (error) {

                reject(error);
            }
        });
    },


    createPriority: async (userId: any, data: IcreatePriorty) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedPriority = await Priority.findOneAndUpdate(
                    { userId },
                    { $set: data },
                    { new: true, upsert: true }
                );

                resolve(updatedPriority);

            } catch (error) {

                reject(error);
            }
        });
    },

    subscribeAPlanForUser: (userId: any, planId: any, durationType: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check is this plan valid or not 

                const planDetails = await SubscriptionPlan.findById(planId)

                if (!planDetails || planDetails.isSuspend === true) {

                    throw new Error("This subcription plan not found ")
                }

                // check have any active plans in user account 

                const userDetails = await User.findById(userId)

                if (!userDetails) {

                    throw new Error("User not found")
                }

                if (userDetails.active_plan === null) {

                    // add selected plan in user account 

                    // create a subscription order

                    const subId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;
                    const startDate = new Date();


                    // calculate price

                    let amount = 0;

                    if (durationType === "yearly") {

                        const yearlyPrice = planDetails.price_monthly * 12;
                        const discount = yearlyPrice * (planDetails.yearly_off / 100);
                        amount = yearlyPrice - discount;

                    } else {

                        amount = planDetails.price_monthly
                    }

                    const now = new Date();
                    const trialEnd = new Date(now.getTime() + planDetails?.trial_period * 24 * 60 * 60 * 1000); // trial in ms


                    const createSubOrder = new SubOrder({
                        subId,
                        userId,
                        planId,
                        plan_price: amount,
                        plan_start_date: startDate,
                        total_amount: amount,
                        durationType: durationType,
                        trial_period: planDetails.trial_period,
                        istrial: true,
                        next_billing_date: trialEnd,
                        plan_end_date: trialEnd

                    })

                    const orderResult = await createSubOrder.save()

                    // add this plan id in user account 

                    const result = await User.findByIdAndUpdate({ _id: userId }, {

                        $set: {
                            active_plan: orderResult._id
                        }
                    },
                        { new: true }
                    )


                    resolve(result)


                } else {

                    // check is  user active plan and slected plan same 

                    const orderDetails = await User.aggregate([
                        {
                            $match: { _id: new mongoose.Types.ObjectId(userId) }
                        },
                        {
                            $lookup: {
                                from: "subscriptionOrder",
                                foreignField: "_id",
                                localField: "active_plan",
                                as: "activePlanOrderDetails"
                            }
                        },

                    ])

                    if (orderDetails && orderDetails[0].planId === planId) {

                        throw new Error(" This plan already active your account  ")
                    }



                    // find user curent active planOrder and update this order active status to false

                    await SubOrder.findOneAndUpdate({ userId: userId }, {

                        $set: {
                            isActive: false
                        }
                    },
                        { new: true }
                    )



                    // add selected plan in user account 

                    // create a subscription order

                    const subId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;
                    const startDate = new Date();


                    let amount = 0;

                    if (durationType === "yearly") {

                        const yearlyPrice = planDetails.price_monthly * 12;
                        const discount = yearlyPrice * (planDetails.yearly_off / 100);
                        amount = yearlyPrice - discount;

                    } else {

                        amount = planDetails.price_monthly
                    }

                    const now = new Date();
                    const trialEnd = new Date(now.getTime() + planDetails.trial_period * 24 * 60 * 60 * 1000); // trial in ms


                    const createSubOrder = new SubOrder({
                        subId,
                        userId,
                        planId,
                        price: amount,
                        plan_start_date: startDate,
                        total_amount: amount,
                        durationType: durationType,
                        trial_period: planDetails.trial_period,
                        istrial: true,
                        next_billing_date: trialEnd

                    })

                    const orderResult = await createSubOrder.save()

                    // add this plan id in user account 

                    const result = await User.findByIdAndUpdate({ _id: userId }, {

                        $set: {
                            active_plan: orderResult._id
                        }
                    },
                        { new: true }
                    )


                    resolve(result)


                }

            } catch (error: any) {

                reject(error.message)
            }

        })

    },

    sendSupportRequest: (id: any, requestData: RequestDataType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const createRequest = new SupportRequest({
                    userId: id,
                    ...requestData
                })

                const result = await createRequest.save()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    }
}

















