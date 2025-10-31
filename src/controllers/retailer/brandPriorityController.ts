
import { brandPriorityService } from "../../services/retailer/brandpriorityService.ts"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';


export const brandPriorityController = {

    addPriorityBrands: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
           

            const result = await brandPriorityService.addPriorityBrands(userId, req.body);

            handleResponse.handleSuccess(res, result, "Priority brands added successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getPriorityBrands: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;

            const result = await brandPriorityService.getPriorityBrands(userId);

            handleResponse.handleSuccess(res, result, "Priority brands retrieved successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    removeBrandPriority: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { brandId } = req.params;

            const result = await brandPriorityService.removeBrandPriority(userId, brandId);

            handleResponse.handleSuccess(res, result, "Priority brand removed successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    }

}


