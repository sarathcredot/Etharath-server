

import { topServiceByVendor } from "../../services/vender/topService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';






export const topController = {

    getTopRetailers: async (req: Request, res: Response) => {
        
        try {
            
            const {limit} = req.query;

            const result = await topServiceByVendor.getTopRetailers(limit ? Number(limit) : 10);

            handleResponse.handleSuccess(res, result, "Top Retailers Find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    }

}