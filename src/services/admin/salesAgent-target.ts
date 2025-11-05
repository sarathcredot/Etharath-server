

import { ObjectId } from "mongoose"
import { TargetSalesAgent } from "../../models/targetSalesAgent"


type IcreateTarget = {

    salesAgentId: ObjectId,
    startDate: string,
    endDate: string,
    target: number

}


export const targetSalesAgentService = {

    createATargetToSalesAgent: async (data: IcreateTarget) => {

        return new Promise(async (resolve, reject) => {

            try {


                // check sales agent details

                const agentData = await TargetSalesAgent.findById(data.salesAgentId)

                if (!agentData) {

                    throw new Error("Sales agent not fount")
                }

                const startDate = new Date(data.startDate);
                const endDate = new Date(data.endDate);

                if (endDate < startDate) {
                    throw new Error("End date must be greater than or equal to start date.");
                }

                let existingRecord = await TargetSalesAgent.findOne({
                    salesAgentId: data.salesAgentId,
                });

                const newTarget = {
                    startDate,
                    endDate,
                    target: data.target,
                    achievement: 0,
                    status: "pending",
                };

                if (existingRecord) {
                    existingRecord.targets.push(newTarget);
                    await existingRecord.save();

                    return resolve({});
                }

                const newRecord = new TargetSalesAgent({
                    salesAgentId: data.salesAgentId,
                    targets: [newTarget],
                });

                await newRecord.save();


                resolve({})

            } catch (error: any) {

                reject(error.message)
            }

        })

    }


}