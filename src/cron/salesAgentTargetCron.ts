

import cron from "node-cron";
import { User } from "../models/user";
import { TargetSalesAgent } from "../models/targetSalesAgent";
import moment from "moment";

cron.schedule("0 5 1 * *", async () => {
    console.log("Running Monthly Sales Target Job...");

    try {
        // 1. Find all sales agents
        const salesAgents = await User.find({
            role: "sales_executive",
            
        });

        if (salesAgents.length === 0) {

            console.log("no sales agents found")

        } else {
            for (const agent of salesAgents) {
                const startDate = moment().startOf("month").toDate();
                const endDate = moment().endOf("month").toDate();

                // 2. Prevent duplicate target for this month
                const exists = await TargetSalesAgent.findOne({
                    salesAgentId: agent._id,
                    "targets.startDate": startDate
                });

                if (exists) {
                    console.log(`Target already exists for ${agent.userName} this month.`);
                    continue;
                }

                // 3. Insert new monthly target entry
                await TargetSalesAgent.updateOne(
                    { salesAgentId: agent._id },
                    {
                        $push: {
                            targets: {
                                startDate,
                                endDate,
                                target: agent.salesAgentTarget,
                                achievement: 0,
                                status: "pending"
                            }
                        }
                    },
                    { upsert: true } // create if not exists
                );

                console.log(`Added target for ${agent.userName}`);
            }


        }

    } catch (err) {
        console.error("Monthly Sales Target Cron Error:", err);
    }
});
