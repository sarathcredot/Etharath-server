
import { priorityService } from "../../services/vender/priorityService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';


export const priorityController = {

    addPriority: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;


            const result = await priorityService.addPriority(userId, req.body);

            handleResponse.handleSuccess(res, result, "Priority brands added successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getPriority: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;

            const result = await priorityService.getPriority(userId);

            handleResponse.handleSuccess(res, result, "Priority brands retrieved successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    updatePriority: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const data = req.body;


            const result = await priorityService.updatePriority(userId, data);

            handleResponse.handleSuccess(res, result, "Priority brand updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    }


}


