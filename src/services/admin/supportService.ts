

import { SupportRequest } from "../../models/support"


export const customerSupportService = {


    getAllSupportRequest: (role: "vendor" | "retailer" | string | any) => {
        return new Promise(async (resolve, reject) => {
            try {
            const pipeline: any[] = [
                {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user",
                },
                },
                {
                $unwind: "$user",
                },
            ];

            // only add match stage if role is provided
            if (role) {
                pipeline.push({
                $match: { "user.role": role },
                });
            }

            const result = await SupportRequest.aggregate(pipeline);
            resolve(result);
            } catch (error: any) {
            reject(error.message);
            }
        });
    },


    getSupportRequestDetailsById: (reqId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SupportRequest.findById(reqId)

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    }
}