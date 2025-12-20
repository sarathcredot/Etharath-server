
import { dashboardService } from "../../services/vender/dashboardService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';




export const dashboardController = {


    getAllCountData: async (req: any, res: Response) => {

        try {

            // const userId = req.user._id;

            const result = await dashboardService.getAllCountData(req?.user)

            handleResponse.handleSuccess(res, result, "Data fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },


    getOrderDataForGraphical: async (req: any, res: Response) => {

        try {

            // const userId = req.user._id; // Assuming user ID is stored in req.user
            const { filter = 'month' } = req.query

            const result = await dashboardService.getOrderDataForGraphical(req?.user, String(filter))

            handleResponse.handleSuccess(res, result, "Data fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);


        }
    },

    getTopSellingStockByVendor: async (req: any, res: Response) => {

        try {

            // const userId = req.user._id;

            const result = await dashboardService.getTopSellingStockByVendor(req?.user)

            handleResponse.handleSuccess(res, result, "Data fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },


    getSalesExecutiveData: async (req: any, res: Response) => {

        try {

            // const userId = req.user._id;

            const result = await dashboardService.getSalesExecutiveData(req?.user)

            handleResponse.handleSuccess(res, result, "Data fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    }


}