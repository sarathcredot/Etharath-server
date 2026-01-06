

import { topServiceByVendor } from "../../services/vender/topService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';






export const topController = {

    getTopRetailers: async (req: Request, res: Response) => {

        try {

            const { limit, sort, search } = req.query;

            const result = await topServiceByVendor.getTopRetailers(limit ? Number(limit) : 10, sort, search);

            handleResponse.handleSuccess(res, result, "Top Retailers Find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    geRetaileriById: async (req: Request, res: Response) => {

        try {

            const { id } = req.params;

            const result = await topServiceByVendor.geRetaileriById(id);

            handleResponse.handleSuccess(res, result, "Retailers Find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    }

}