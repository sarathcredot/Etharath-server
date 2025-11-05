
import { Product } from "../../models/product"
import { Order } from "../../models/order"
import { Claim } from "../../models/claim"
import { OrderStatus } from "../../utils/constants"



export const dashBoardService = {


    getTotalPendingOrderClaimProductCount: async (salesAgentId: any) => {

        return new Promise(async (resolve, reject) => {

            try {


                const [totalAssignedOrders, totalPendingOrders, totalAssignedClaims, totalPendingClaims] = await Promise.all([

                    // count total  order
                    Order.countDocuments({ assignedToSalesAgent: salesAgentId }),
                    Order.countDocuments({ assignedToSalesAgent: salesAgentId, status: OrderStatus.PENDING }),

                    // count total claims
                    Claim.countDocuments({ assignedToSalesAgent: salesAgentId }),
                    Claim.countDocuments({ assignedToSalesAgent: salesAgentId, status: OrderStatus.PENDING })

                ])


                resolve({

                    totalAssignedOrders: totalAssignedOrders || 0,
                    totalPendingOrders: totalPendingOrders || 0,
                    totalAssignedClaims: totalAssignedClaims || 0,
                    totalPendingClaims: totalPendingClaims || 0

                })


            } catch (error: any) {

                reject(error.message)
            }

        })
    }

}