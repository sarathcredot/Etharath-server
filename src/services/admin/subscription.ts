
import { SubscriptionPlanType, ISubscriptionPlanType } from "../../types/subscription"
import { SubscriptionPlan } from "../../models/subscription"
import { GetallArrgu } from "../../types/product"
import { SubOrder } from "../../models/subscriptionOrdes"
import { any } from "zod"
import mongoose from "mongoose"
import { User } from "../../models/user"





export const adminSubscriptionService = {

    // cretae a subscription plan

    createPlan: (data: ISubscriptionPlanType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const planExist = await SubscriptionPlan.findOne({ plan: data.plan, role: data.role })

                if (planExist) {

                    throw new Error("this plan already created")
                }

                const final = new SubscriptionPlan(data)

                const result = await final.save()

                resolve(result)


            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    // get all ubscription plan

    getAllPlan: (data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {

                let query: any = {};

                if (data.role && data.role !== "undefined") {

                    query.role = data.role
                }

                if (data.search) {

                    query.$or = [
                        { plan: { $regex: data.search, $options: 'i' } },
                    ];
                }

                const skip = (data.page - 1) * data.limit;


                const [plans, total] = await Promise.all([

                    SubscriptionPlan.find(query)
                        .skip(skip)
                        .limit(data.limit)
                        .sort({ createdAt: -1 }),

                    SubscriptionPlan.countDocuments(query)

                ])

                resolve(plans)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    // get plan by id

    // getPlanDetailsById: (planId: any) => {

    //     return new Promise(async (resolve, reject) => {

    //         try {

    //             const result = await SubscriptionPlan.findById(planId)

    //             if (!result) {

    //                 throw new Error("Plan not found")
    //             }

    //             resolve(result)

    //         } catch (error: any) {

    //             reject(error.message)
    //         }
    //     })

    // },


    getPlanDetailsWithStats: (planId: any) => {
        return new Promise(async (resolve, reject) => {
            try {

                const today = new Date()

                const result = await SubscriptionPlan.aggregate([
                    {
                        $match: {
                            _id: new mongoose.Types.ObjectId(planId)
                        }
                    },
                    {
                        $lookup: {
                            from: "subscriptionorders", // ⚠️ collection name (check pluralization)
                            localField: "_id",
                            foreignField: "planId",
                            as: "subscriptions"
                        }
                    },
                    {
                        $addFields: {
                            totalSubscriptions: {
                                $size: "$subscriptions"
                            },
                            totalActiveSubscriptions: {
                                $size: {
                                    $filter: {
                                        input: "$subscriptions",
                                        as: "sub",
                                        cond: {
                                            $and: [
                                                { $eq: ["$$sub.isActive", true] },
                                                { $gte: ["$$sub.plan_end_date", today] }
                                            ]
                                        }
                                    }
                                }
                            },
                            totalExpiredSubscriptions: {
                                $size: {
                                    $filter: {
                                        input: "$subscriptions",
                                        as: "sub",
                                        cond: {
                                            $lt: ["$$sub.plan_end_date", today]
                                        }
                                    }
                                }
                            },
                            totalRevenue: {
                                $sum: {
                                    $map: {
                                        input: {
                                            $filter: {
                                                input: "$subscriptions",
                                                as: "sub",
                                                cond: {
                                                    $eq: ["$$sub.paymentStatus", "paid"]
                                                }
                                            }
                                        },
                                        as: "paidSub",
                                        in: "$$paidSub.total_amount"
                                    }
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            subscriptions: 0 // remove raw array from response
                        }
                    }
                ])

                if (!result.length) {
                    throw new Error("Plan not found")
                }

                resolve(result[0])

            } catch (error: any) {
                reject(error.message)
            }
        })
    },




    // get plan by role

    getPlanByRole: (role: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubscriptionPlan.find({ role: role })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    // update plan details by id

    UpdatePlanDetailsById: (planId: any, data: ISubscriptionPlanType) => {

        return new Promise(async (resolve, reject) => {

            try {

                let planDetail = await SubscriptionPlan.findById(planId)

                if (!planDetail) {

                    throw new Error("No plans Found")
                }

                // const existsplan: any = await SubscriptionPlan.find({ plan: data.plan })

                // if (existsplan && existsplan._id.toString() !== planDetail._id.toString()) {

                //     throw new Error("This plan already exists");
                // }

                // update plan 

                planDetail.set({ ...data })

                await planDetail.save()
                resolve(planDetail)

            } catch (error: any) {

                reject(error.message)
            }

        })

    },

    updateStatusByPlanId: (planId: any, status: boolean) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await SubscriptionPlan.findByIdAndUpdate({ _id: planId },
                    {
                        $set: { isSuspend: status }
                    },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("Plan not found")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    deletePlanById: (planId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubscriptionPlan.findByIdAndDelete(planId)

                if (!result) {

                    throw new Error("Plan not found")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }

        })
    },

    getPlanUnderAllActiveOrders: (planId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { planId: new mongoose.Types.ObjectId(planId), isActive: true }

                if (data.search) {

                    query.$or = [
                        { subId: { $regex: data.search, $options: 'i' } },
                    ];
                }

                const skip = (data.page - 1) * data.limit;


                const [subOrders, total] = await Promise.all([

                    SubOrder.aggregate([

                        { $match: query },
                        {
                            $lookup: {
                                from: "users",
                                foreignField: "_id",
                                localField: "userId",
                                as: "userDetails"
                            }
                        },
                        {
                            $lookup: {
                                from: "kycs",
                                foreignField: "createdBy",
                                localField: "userId",
                                as: "kycDetails"
                            }
                        },


                        {
                            $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $sort: { createdAt: -1 }
                        },
                        {
                            $skip: skip
                        },
                        {
                            $limit: data.limit
                        }

                    ]),

                    SubOrder.countDocuments(query)
                ])

                resolve({
                    result: subOrders,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Subscription active orders find successfully",
                });

            } catch (error: any) {

                reject(error.message)
            }

        })

    },


    getSubScriptionOrderDetailsById: (orderId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubOrder.aggregate([
                    { $match: { _id: new mongoose.Types.ObjectId(orderId) } },
                    {
                        $lookup: {
                            from: "users",
                            foreignField: "_id",
                            localField: "userId",
                            as: "userDetails"
                        }
                    },
                    {
                        $lookup: {
                            from: "kycs",
                            foreignField: "createdBy",
                            localField: "userId",
                            as: "kycDetails"
                        }
                    },
                    {
                        $lookup: {
                            from: "subscriptionplans",
                            foreignField: "_id",
                            localField: "planId",
                            as: "planDetails"
                        }
                    },


                    {
                        $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $unwind: { path: "$planDetails", preserveNullAndEmptyArrays: true }
                    },
                ])

                if (!result) {

                    throw new Error("This subscription order not found")
                }

                resolve(result[0])

            } catch (error: any) {

                reject(error.message)
            }
        })


    },


    updateSubscriptionOrderExpiryDate: (orderId: any, data: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubOrder.findByIdAndUpdate({ _id: orderId },
                    {
                        $set: {
                            plan_start_date: data?.plan_start_date,
                            plan_end_date: data?.plan_end_date,
                            next_billing_date: data?.plan_end_date,
                            trial_period: data?.trial_period,
                            trial_end_date: data?.trial_end_date,
                            planId: data?.planId,
                            durationType: data?.durationType

                        }
                    },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("This subscription order not found ")
                }

                resolve(result)


            } catch (error: any) {

                reject(error.message)

            }
        })

    },


    getAllSubscriptionPurchaseTransactionsOLD: (userId: any, data: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {


                const query: any = { userId: new mongoose.Types.ObjectId(userId) }

                if (data.search) {

                    query.$or = [
                        { subId: { $regex: data.search, $options: 'i' } },
                    ];
                }


                const skip = (data.page - 1) * data.limit;

                const pipeline: any[] = [

                    { $match: query },
                    {

                        $lookup: {
                            from: "users",
                            foreignField: "_id",
                            localField: "userId",
                            as: "userDetails"
                        }

                    },

                    {
                        $unwind: "$userDetails"
                    },
                    {

                        $lookup: {
                            from: "subscriptionplans",
                            foreignField: "_id",
                            localField: "planId",
                            as: "planDetails"
                        }

                    },
                    {
                        $unwind: "$planDetails"
                    },
                    {
                        $sort: { createdAt: -1 }
                    },
                    {
                        $skip: skip
                    },
                    {
                        $limit: data.limit
                    }


                ]

                if (data.filter) {
                    pipeline.push({
                        $match: { "userDetails.role": data.filter },
                    });
                }

                // for count doument
                const countPipeline = [...pipeline, { $count: "total" }];


                const [allOrders, countResult]: any[] = await Promise.all([

                    SubOrder.aggregate(pipeline),

                    SubOrder.aggregate(countPipeline),


                ])

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: allOrders,
                    total,
                    currentPage: data.page,
                    totalPages: Math.ceil(total / data.limit),
                    message: "Subscription all orders find successfully",
                });



            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllSubscriptionPurchaseTransactions: (userId: any, data: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                const query: any = { userId: new mongoose.Types.ObjectId(userId) };

                const search = (data.search || "").trim();
                const skip = (Number(data.page) - 1) * Number(data.limit);

                // common stages (no pagination here)
                const basePipeline: any[] = [
                    { $match: query },

                    {
                        $lookup: {
                            from: "users",
                            foreignField: "_id",
                            localField: "userId",
                            as: "userDetails",
                        },
                    },
                    { $unwind: "$userDetails" },

                    {
                        $lookup: {
                            from: "subscriptionplans",
                            foreignField: "_id",
                            localField: "planId",
                            as: "planDetails",
                        },
                    },
                    { $unwind: "$planDetails" },

                    // ✅ filter must be BEFORE pagination if you keep it
                    ...(data.filter ? [{ $match: { "userDetails.role": data.filter } }] : []),

                    // ✅ Search ONLY subId (safe even if subId is number/ObjectId)
                    ...(search
                        ? [
                            { $addFields: { subIdStr: { $toString: "$subId" } } },
                            { $match: { subIdStr: { $regex: search, $options: "i" } } },
                        ]
                        : []),
                ];

                // result pipeline (adds pagination)
                const resultPipeline = [
                    ...basePipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: skip },
                    { $limit: Number(data.limit) },
                ];

                // count pipeline (NO skip/limit)
                const countPipeline = [...basePipeline, { $count: "total" }];

                const [allOrders, countResult]: any[] = await Promise.all([
                    SubOrder.aggregate(resultPipeline),
                    SubOrder.aggregate(countPipeline),
                ]);

                const total = countResult?.[0]?.total || 0;

                resolve({
                    result: allOrders,
                    total,
                    currentPage: Number(data.page),
                    totalPages: Math.ceil(total / Number(data.limit)),
                    message: "Subscription all orders find successfully",
                });
            } catch (error: any) {
                reject(error.message);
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
                    let price_off = 0

                    if (durationType === "yearly") {

                        const yearlyPrice = planDetails.price_monthly * 12;

                        if (planDetails.yearly_off) {

                            const discount = yearlyPrice * (planDetails.yearly_off / 100);
                            amount = yearlyPrice - discount;
                            price_off = planDetails.yearly_off

                        } else {

                            amount = yearlyPrice
                        }



                    } else {

                        amount = planDetails.price_monthly
                    }

                    const now = new Date();
                    const trialEnd = new Date(now.getTime() + planDetails?.trial_period * 24 * 60 * 60 * 1000); // trial in ms
                    let planExpire = new Date(trialEnd);

                    if (durationType === "monthly") {

                        planExpire.setMonth(planExpire.getMonth() + 1);

                    } else if (durationType === "yearly") {

                        planExpire.setFullYear(planExpire.getFullYear() + 1);

                    }

                    const createSubOrder = new SubOrder({
                        subId,
                        userId,
                        planId,
                        plan_price: planDetails.price_monthly,
                        plan_start_date: startDate,
                        total_amount: amount,
                        durationType: durationType,
                        price_off,
                        trial_period: planDetails.trial_period,
                        istrial: true,
                        trial_end_date: trialEnd,
                        next_billing_date: planExpire,
                        plan_end_date: planExpire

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

                    const orderDetails: any = await User.aggregate([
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
                            $unwind: { path: "$activePlanOrderDetails", preserveNullAndEmptyArrays: true }
                        }

                    ])

                    if (orderDetails) {

                        const today = new Date()

                        // chekc is selected plan and existing plan are same

                        console.log("e plan id", orderDetails[0]?.activePlanOrderDetails)

                        console.log("e plan id", orderDetails[0]?.activePlanOrderDetails?.planId)

                        if (orderDetails[0].activePlanOrderDetails?.planId?.toString() === planId?.toString()) {


                            const isExpired =
                                orderDetails[0].activePlanOrderDetails?.plan_end_date &&
                                new Date(orderDetails[0].activePlanOrderDetails?.plan_end_date) < today;

                            if (
                                orderDetails[0].activePlanOrderDetails?.isCancelled === true ||
                                orderDetails[0].activePlanOrderDetails?.isActive === false ||
                                isExpired
                            ) {
                                // purchase plan

                                const subId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;
                                const startDate = new Date();


                                // calculate price

                                let amount = 0;
                                let price_off = 0

                                if (durationType === "yearly") {

                                    const yearlyPrice = planDetails.price_monthly * 12;

                                    if (planDetails.yearly_off) {

                                        const discount = yearlyPrice * (planDetails.yearly_off / 100);
                                        amount = yearlyPrice - discount;
                                        price_off = planDetails.yearly_off

                                    } else {

                                        amount = yearlyPrice
                                    }
                                } else {

                                    amount = planDetails.price_monthly
                                }


                                const now = startDate ? new Date(startDate) : new Date();

                                // Calculate plan expiry date
                                let planExpire = new Date(now);

                                if (durationType === "monthly") {

                                    planExpire.setMonth(planExpire.getMonth() + 1);

                                } else if (durationType === "yearly") {

                                    planExpire.setFullYear(planExpire.getFullYear() + 1);
                                }

                                // Create subscription order (NO TRIAL)
                                const createSubOrder = new SubOrder({
                                    subId: subId,
                                    userId: userId,
                                    planId: planId,
                                    plan_price: planDetails.price_monthly,
                                    plan_start_date: now,
                                    total_amount: amount,
                                    durationType: durationType,
                                    price_off: price_off,

                                    // No trial
                                    istrial: false,

                                    // Billing & expiry
                                    next_billing_date: planExpire,
                                    plan_end_date: planExpire
                                });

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

                                throw new Error("This plan is already active on your account");
                            }



                        } else {

                            const subId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;
                            const startDate = new Date();


                            // calculate price

                            let amount = 0;
                            let price_off = 0

                            if (durationType === "yearly") {

                                const yearlyPrice = planDetails.price_monthly * 12;

                                if (planDetails.yearly_off) {

                                    const discount = yearlyPrice * (planDetails.yearly_off / 100);
                                    amount = yearlyPrice - discount;
                                    price_off = planDetails.yearly_off

                                } else {

                                    amount = yearlyPrice
                                }
                            } else {

                                amount = planDetails.price_monthly
                            }


                            const now = startDate ? new Date(startDate) : new Date();

                            // Calculate plan expiry date
                            let planExpire = new Date(now);

                            if (durationType === "monthly") {

                                planExpire.setMonth(planExpire.getMonth() + 1);

                            } else if (durationType === "yearly") {

                                planExpire.setFullYear(planExpire.getFullYear() + 1);
                            }

                            // Create subscription order (NO TRIAL)
                            const createSubOrder = new SubOrder({
                                subId: subId,
                                userId: userId,
                                planId: planId,
                                plan_price: planDetails.price_monthly,
                                plan_start_date: now,
                                total_amount: amount,
                                durationType: durationType,
                                price_off: price_off,

                                // No trial
                                istrial: false,

                                // Billing & expiry
                                next_billing_date: planExpire,
                                plan_end_date: planExpire
                            });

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



                    } else {

                        throw new Error("Something went wrong")

                    }
                }

            } catch (error: any) {

                reject(error.message)
            }

        })

    },






}