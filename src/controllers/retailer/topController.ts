

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { topServiceByRetailer } from "../../services/retailer/topServices"





export const topController = {

    getTopVendors: async (req: Request, res: Response) => {

        const {limit} = req.query;

        try {

            const result = await topServiceByRetailer.getTopVendors(limit ? Number(limit) : 10);

            handleResponse.handleSuccess(res, result, "Top Vendors find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    }

}

