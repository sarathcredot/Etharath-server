
import { dashBoardService } from "../../services/salesAgent/dashboardService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';





export const dashboardController = {


    // getTotalPendingOrderClaimProductCount: async (req: any, res: Response) => {

    //     try {

    //         const userId = req.user._id;


    //         const result = await dashBoardService.getTotalPendingOrderClaimProductCount(userId)

    //         handleResponse.handleSuccess(res, result, "Dashboard data find successfully", 200);



    //     } catch (error: any) {

    //         handleResponse.handleError(res, "", error, 500);

    //     }
    // }


    getDashboardData: async (req: any, res: Response) => {
        try {

            const userId = req.user._id;

            const result = await dashBoardService.getDashboardData(userId)

            handleResponse.handleSuccess(res, result, "Dashboard data find successfully", 200);



        } catch (error: any) {
            handleResponse.handleError(res, "", error, 500);
        }
    }

}