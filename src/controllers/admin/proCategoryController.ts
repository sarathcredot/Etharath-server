

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { proCategoryService } from "../../services/admin/proCategoryService"




export const proCategoryController = {


    createProductCategory: async (req: Request, res: Response) => {

        try {


            const result = await proCategoryService.createProductCategory(req.body);

            handleResponse.handleSuccess(res, result, "Product category created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAllCategory: async (req: Request, res: Response) => {

        try {
            const result = await proCategoryService.getAllCategory();

            handleResponse.handleSuccess(res, result, "Product categories fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    }
}