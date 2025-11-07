
import { Claim } from "../../models/claim";
import { Order } from "../../models/order";
import { TargetSalesAgent } from "../../models/targetSalesAgent"




export const targetService = {


    getmonthlyTargetSummary: async (salesAgentId: any, month: number, year: number) => {

        return new Promise(async (resolve, reject) => {

            try {

                let targetSummery = {}

                // Get the start and end of the month
                const startOfMonth = new Date(year, month - 1, 1);
                const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

                // Find the agent’s record
                const record = await TargetSalesAgent.findOne({ salesAgentId });

                if (!record) {
                    throw new Error("No target record found for this sales agent.");
                }

                //Filter targets for that month
                const monthlyTargets = record.targets.filter((target: any) => {
                    return (
                        target.startDate <= endOfMonth &&
                        target.endDate >= startOfMonth
                    );
                });

                if (monthlyTargets.length === 0) {

                    targetSummery = {

                        message: "No targets found for this month.",
                        totalTarget: 0,
                        totalAchievement: 0,
                        status: "",


                    }


                } else {

                    //Calculate summary

                    const totalTarget = monthlyTargets.reduce((sum: number, t: any) => sum + (t.target || 0), 0);
                    const totalAchievement = monthlyTargets.reduce(
                        (sum: number, t: any) => sum + (t.achievement || 0),
                        0
                    );

                    // Calculate performance percentage
                    const progress = totalTarget > 0 ? (totalAchievement / totalTarget) * 100 : 0;

                    // Determine status based on performance
                    let status = "";
                    if (progress < 50) {
                        status = "Bad";
                    } else if (progress >= 50 && progress < 80) {
                        status = "Good";
                    } else if (progress >= 80) {
                        status = "Excellent";
                    }



                    targetSummery = {
                        message: "Monthly target summary fetched successfully.",
                        totalTarget,
                        totalAchievement,
                        status
                    }
                }

                // Order performance

                const orderCounts = await Order.aggregate([
                    {
                        $match: {
                            orderDate: { $gte: startOfMonth, $lte: endOfMonth }
                        }
                    },
                    {
                        $group: {
                            _id: "$status",
                            count: { $sum: 1 }
                        }
                    }
                ]);

                const orderResult = {
                    pending: 0,
                    completed: 0,
                };

                orderCounts.forEach((c) => {
                    if (c._id === "pending") orderResult.pending = c.count;
                    if (c._id === "completed") orderResult.completed = c.count;
                });


                // claim performance

                const claimCounts = await Claim.aggregate([
                    {
                        $match: {
                            orderDate: { $gte: startOfMonth, $lte: endOfMonth }
                        }
                    },
                    {
                        $group: {
                            _id: "$status",
                            count: { $sum: 1 }
                        }
                    }
                ]);

                const claimResult = {
                    pending: 0,
                    completed: 0,
                };

                claimCounts.forEach((c) => {
                    if (c._id === "pending") claimResult.pending = c.count;
                    if (c._id === "completed") claimResult.completed = c.count;
                });

                resolve({

                    targetSummery,
                    orderResult,
                    claimCounts
                })





            } catch (error: any) {

                reject(error.message)
            }
        })

    },


    curentTargetProgressReport: (salesAgentId: any) => {

        return new Promise((resolve, reject) => {

            try {



            } catch (error: any) {

                reject(error.message)
            }
        })
    }




}