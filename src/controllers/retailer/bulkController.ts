

import { bulkServices } from "../../services/retailer/bulkServices";
import { Request, Response } from "express";
import { handleResponse } from "../../utils/responseHandler";


export const bulkController = {


    streamOrders: async (req: any, res: Response) => {

        try {


            await bulkServices.streamOrders(req?.user, res);

        } catch (error: any) {

            console.error("Export error:", error);

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    streamClaims: async (req: any, res: Response) => {

        try {


            await bulkServices.streamClaims(req?.user, res);

        } catch (error: any) {

            console.error("Export error:", error);

            handleResponse.handleError(res, "", error.message, 500);

        }
    }

}