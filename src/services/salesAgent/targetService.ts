
import mongoose from "mongoose";
import { Claim } from "../../models/claim";
import { Order } from "../../models/order";
import { TargetSalesAgent } from "../../models/targetSalesAgent"
import { User } from "../../models/user";




export const targetService = {


    // getmonthlyTargetSummary: async (salesAgentId: any, month: number, year: number) => {

    //     return new Promise(async (resolve, reject) => {

    //         try {

    //             let targetSummery = {}

    //             // Get the start and end of the month
    //             const startOfMonth = new Date(year, month - 1, 1);
    //             const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    //             // Find the agent’s record
    //             const record = await TargetSalesAgent.findOne({ salesAgentId });

    //             if (!record) {
    //                 throw new Error("No target record found for this sales agent.");
    //             }

    //             //Filter targets for that month
    //             const monthlyTargets = record.targets.filter((target: any) => {
    //                 return (
    //                     target.startDate <= endOfMonth &&
    //                     target.endDate >= startOfMonth
    //                 );
    //             });

    //             if (monthlyTargets.length === 0) {

    //                 targetSummery = {

    //                     message: "No targets found for this month.",
    //                     totalTarget: 0,
    //                     totalAchievement: 0,
    //                     status: "",


    //                 }


    //             } else {

    //                 //Calculate summary

    //                 const totalTarget = monthlyTargets.reduce((sum: number, t: any) => sum + (t.target || 0), 0);
    //                 const totalAchievement = monthlyTargets.reduce(
    //                     (sum: number, t: any) => sum + (t.achievement || 0),
    //                     0
    //                 );

    //                 // Calculate performance percentage
    //                 const progress = totalTarget > 0 ? (totalAchievement / totalTarget) * 100 : 0;

    //                 // Determine status based on performance
    //                 let status = "";
    //                 if (progress < 50) {
    //                     status = "Bad";
    //                 } else if (progress >= 50 && progress < 80) {
    //                     status = "Good";
    //                 } else if (progress >= 80) {
    //                     status = "Excellent";
    //                 }



    //                 targetSummery = {
    //                     message: "Monthly target summary fetched successfully.",
    //                     totalTarget,
    //                     totalAchievement,
    //                     status
    //                 }
    //             }

    //             // Order performance

    //             const orderCounts = await Order.aggregate([
    //                 {
    //                     $match: {
    //                         orderDate: { $gte: startOfMonth, $lte: endOfMonth }
    //                     }
    //                 },
    //                 {
    //                     $group: {
    //                         _id: "$status",
    //                         count: { $sum: 1 }
    //                     }
    //                 }
    //             ]);

    //             const orderResult = {
    //                 pending: 0,
    //                 completed: 0,
    //             };

    //             orderCounts.forEach((c) => {
    //                 if (c._id === "pending") orderResult.pending = c.count;
    //                 if (c._id === "completed") orderResult.completed = c.count;
    //             });


    //             // claim performance

    //             const claimCounts = await Claim.aggregate([
    //                 {
    //                     $match: {
    //                         orderDate: { $gte: startOfMonth, $lte: endOfMonth }
    //                     }
    //                 },
    //                 {
    //                     $group: {
    //                         _id: "$status",
    //                         count: { $sum: 1 }
    //                     }
    //                 }
    //             ]);

    //             const claimResult = {
    //                 pending: 0,
    //                 completed: 0,
    //             };

    //             claimCounts.forEach((c) => {
    //                 if (c._id === "pending") claimResult.pending = c.count;
    //                 if (c._id === "completed") claimResult.completed = c.count;
    //             });

    //             resolve({

    //                 targetSummery,
    //                 orderResult,
    //                 claimCounts
    //             })





    //         } catch (error: any) {

    //             reject(error.message)
    //         }
    //     })

    // },

    getmonthlyTargetSummary: async (salesAgentId: any, month: number, year: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                const startOfMonth = new Date(year, month - 1, 1);
                const endOfMonth = new Date(year, month, 0, 23, 59, 59);

                const targetReport = await TargetSalesAgent.aggregate([
                    {
                        $match: {
                            salesAgentId: new mongoose.Types.ObjectId(salesAgentId)
                        }
                    },
                    { $unwind: "$targets" },
                    {
                        $match: {
                            "targets.Date": {
                                $gte: startOfMonth,
                                $lte: endOfMonth
                            }
                        }
                    },
                    {
                        $group: {
                            _id: "$salesAgentId",
                            monthlyTarget: { $sum: 1 },
                            entries: {
                                $push: {
                                    date: "$targets.Date",
                                    target: "$targets.target"
                                }
                            },
                            maxTarget: { $max: "$targets.target" }
                        }
                    }
                ]);

                




            } catch (error: any) {

                reject(error.message)

            }
        })

    },


    currentMonthTargetProgressReport: (salesAgentId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const currentDate = new Date();
                const currentTarget: any = await User.findById(salesAgentId).select("salesAgentTarget");

                // Start of current month
                const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

                // End of current month
                const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);


                const targetReport: any = await TargetSalesAgent.aggregate([
                    { $match: { salesAgentId: new mongoose.Types.ObjectId(salesAgentId) } },

                    { $unwind: "$targets" },

                    {
                        $match: {
                            "targets.Date": {
                                $gte: startOfMonth,
                                $lte: endOfMonth
                            }
                        }
                    },

                    {
                        $count: "monthlyTarget"
                    }
                ]);


                if (currentTarget === 0 && targetReport?.monthlyTarget?.length === 0) {

                    resolve({
                        data: null,
                        message: "No target assigned for this month",

                    })
                } else {

                    let status = "";

                    if (targetReport?.monthlyTarget?.length === 0) {
                        status = "pending"
                    }

                    if (targetReport?.monthlyTarget?.length > 0) {
                        status = "in_progress"
                    }

                    if (targetReport?.monthlyTarget?.length > currentTarget) {
                        status = "completed"
                    }

                    let progress = currentTarget > 0 ? (targetReport?.monthlyTarget?.length / currentTarget) * 100 : 0;

                    progress = parseFloat(progress.toFixed(2));
                    let performance = "";

                    if (progress >= 90) {
                        performance = "Excellent";
                    } else if (progress >= 60) {
                        performance = "Good";
                    } else if (progress >= 30) {
                        performance = "Average";
                    } else {
                        performance = "Bad";
                    }



                    const data = {

                        currentTarget,
                        targetReport,
                        progress,
                        performance,
                        status,
                        month: currentDate.toLocaleString("default", { month: "long" }),
                        year: currentDate.getFullYear(),
                    }

                    resolve({
                        data,
                        message: "Current month target progress report fetched successfully",

                    })

                }
            } catch (error: any) {

                reject(error.message)
            }
        })
    }




}