



import { targetService } from "../../services/salesAgent/targetService"
import { Request, Response } from 'express';
import { handleResponse } from "../../utils/responseHandler"




export const targetController = {

    getmonthlyTargetSummary: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { year, month } = req.query

            const result = await targetService.getMonthReportForProgressBar(userId, month, year)

            handleResponse.handleSuccess(res, result, "Target summery find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    }

}

