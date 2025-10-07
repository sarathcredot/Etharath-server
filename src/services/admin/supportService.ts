

import { SupportRequest } from "../../models/support"


export const customerSupportService = {


    getAllSupportRequest: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SupportRequest.aggregate([
                    {
                        $lookup: {
                            from: "users",
                            localField: "userId",
                            foreignField: "_id",
                            as: "user"

                        }
                    },
                    {
                        $unwind: "$user"

                    },
                ])

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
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