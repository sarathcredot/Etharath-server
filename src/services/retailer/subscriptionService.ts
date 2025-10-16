
import { SubOrder } from "../../models/subscriptionOrdes"
import { SubscriptionPlan } from "../../models/subscription"
import { User } from "../../models/user"
import mongoose from "mongoose"





export const subscriptionService = {



    subScribAPlan: (userId: any, planId: any, durationType: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check is this plan valid or not 

                const planDetails = await SubscriptionPlan.findById(planId)

                if (!planDetails || planDetails.isSuspend === true) {

                    throw new Error("This subcription plan not found ")
                }

                // check have any active plans in user account 

                const userDetails = await User.findById(userId)

                if (userDetails && userDetails.active_plan === null) {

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

    purchaseSubscriptionPlan: (userId: any, planId: any, durationType: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check is this plan valid or not 

                const planDetails = await SubscriptionPlan.findById(planId)

                if (!planDetails || planDetails.isSuspend === true) {

                    throw new Error("This subcription plan not found ")
                }

                // check have any active plans in user account 

                const userDetails = await User.findById(userId)

                if (userDetails && userDetails.active_plan === null) {

                    // add selected plan in user account 

                    // create a subscription order

                    const subId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;
                    const startDate = new Date();
                    const endDate = new Date(startDate);
                    let trialEndDate

                    // handle subscription duration
                    if (durationType === "monthly") {
                        endDate.setMonth(endDate.getMonth() + 1);
                    } else {
                        endDate.setFullYear(endDate.getFullYear() + 1);
                    }

                    // handle trial period
                    if (planDetails.trial_period > 0) {
                        // set trial end date = startDate + trial_period (in days)

                        trialEndDate = new Date(startDate)
                        trialEndDate.setDate(trialEndDate.getDate() + planDetails.trial_period);

                        // extend final end date also by trial period
                        endDate.setDate(endDate.getDate() + planDetails.trial_period);
                    }

                    // calculate price

                    let amount = 0;

                    if (durationType === "yearly") {

                        const yearlyPrice = planDetails.price_monthly * 12;
                        const discount = yearlyPrice * (planDetails.yearly_off / 100);
                        amount = yearlyPrice - discount;

                    } else {

                        amount = planDetails.price_monthly
                    }

                    const saveData: any = {
                        subId,
                        userId,
                        planId,
                        plan_price: amount,
                        plan_start_date: startDate,
                        plan_end_date: endDate,
                        total_amount: amount,
                        paymentStatus: "paid",
                        durationType: durationType
                    }

                    if (planDetails.trial_period > 0) {

                        saveData.trial_period = planDetails.trial_period,
                            saveData.rial_end_date = trialEndDate
                    }

                    const createSubOrder = new SubOrder(saveData)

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
                                from: "subscriptionorders",
                                foreignField: "_id",
                                localField: "active_plan",
                                as: "activePlanOrderDetails"
                            }
                        },
                        {
                            $unwind: "$activePlanOrderDetails"
                        }

                    ])


                    // check user account curent active plan reached end date 

                    const activePlan = orderDetails[0].activePlanOrderDetails;
                    const currentDate = new Date();


                    if (new Date(activePlan.end_date) <= currentDate) {

                        // update this subOrder isActive filed to false

                        await SubOrder.findByIdAndUpdate({ _id: userDetails?.active_plan }, {

                            $set: { isActive: false }
                        })

                    } else {

                        // chekc user select plan and exist plan is same 

                        if (activePlan?.planId.toString() === planId.toString()) {

                            throw new Error("This plan already active your account")

                        } else {

                            await SubOrder.findByIdAndUpdate({ _id: userDetails?.active_plan }, {

                                $set: { isActive: false }
                            })
                        }

                    }


                    // purchase new plan

                    const subId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;
                    const startDate = new Date();
                    const endDate = new Date(startDate);
                    let trialEndDate

                    // handle subscription duration
                    if (durationType === "monthly") {
                        endDate.setMonth(endDate.getMonth() + 1);
                    } else {
                        endDate.setFullYear(endDate.getFullYear() + 1);
                    }

                    // handle trial period
                    if (planDetails.trial_period > 0) {
                        // set trial end date = startDate + trial_period (in days)

                        trialEndDate = new Date(startDate)
                        trialEndDate.setDate(trialEndDate.getDate() + planDetails.trial_period);

                        // extend final end date also by trial period
                        endDate.setDate(endDate.getDate() + planDetails.trial_period);
                    }

                    // calculate price

                    let amount = 0;

                    if (durationType === "yearly") {

                        const yearlyPrice = planDetails.price_monthly * 12;
                        const discount = yearlyPrice * (planDetails.yearly_off / 100);
                        amount = yearlyPrice - discount;

                    } else {

                        amount = planDetails.price_monthly
                    }

                    const saveData: any = {
                        subId,
                        userId,
                        planId,
                        plan_price: amount,
                        plan_start_date: startDate,
                        plan_end_date: endDate,
                        total_amount: amount,
                        paymentStatus: "paid",
                        durationType: durationType
                    }

                    if (planDetails.trial_period > 0) {

                        saveData.trial_period = planDetails.trial_period,
                            saveData.rial_end_date = trialEndDate
                    }

                    const createSubOrder = new SubOrder(saveData)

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

    getAllSubscriptionOrders: (userId: any, search: any) => {

        return new Promise(async (resolve, reject) => {


            try {

                const query: any = { userId: new mongoose.Types.ObjectId(userId) }

                if (search) {

                    query.$or = [
                        { subId: { $regex: search, $options: 'i' } },
                    ];
                }

                const result = await SubOrder.aggregate([
                    {
                        $match: query
                    },
                    {
                        $lookup: {
                            from: "subscriptionplans",
                            localField: "planId",
                            foreignField: "_id",
                            as: "planDetails",
                        },
                    },
                    {
                        $unwind: { path: "$planDetails", preserveNullAndEmptyArrays: true }
                    }

                ])

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }

        })


    },

    getSubscriptionOrderDetailsById: (orderId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await SubOrder.aggregate([
                    {
                        $match: { _id: new mongoose.Types.ObjectId(orderId) }
                    },
                    {
                        $lookup: {
                            from: "subscriptionplans",
                            localField: "planId",
                            foreignField: "_id",
                            as: "planDetails",
                        },
                    },
                    {
                        $unwind: { path: "$planDetails", preserveNullAndEmptyArrays: true }
                    }

                ])

                if (!result[0]) {

                    throw new Error("Subscription order not found")
                }

                resolve(result[0])


            } catch (error: any) {

                reject(error.message)
            }
        })


    },

    getAllPlas: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubscriptionPlan.find({ role: "retailer", isSuspend: false })

                if (!result) {

                    throw new Error("No active subscription plan found")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }

        })
    }

}