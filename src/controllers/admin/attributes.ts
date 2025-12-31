


import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { attributesService } from "../../services/admin/attributesServices"



export const attributesController = {


    addAttributes: async (req: Request, res: Response) => {


        try {


            const result = await attributesService.addAttribute(req.body)
            handleResponse.handleSuccess(res, result, "Attribute added successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAttributes: async (req: Request, res: Response) => {

        try {

            const { attribute, search, status, limit = 10, page = 1 } = req.query
            const result = await attributesService.getAttributes(attribute as string, {

                search,
                status,
                limit: Number(limit),
                page: Number(page)
            })
            console.log("atri",result)
            handleResponse.handleSuccess(res, result, "Find attribute successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    deleteAttribute: async (req: Request, res: Response) => {

        try {

            const result = await attributesService.deleteAttribute(req.body)
            handleResponse.handleSuccess(res, result, "Attribute deleted successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }

    },

    updateStatus: async (req: Request, res: Response) => {

        try {

            const result = await attributesService.updateStatus(req.body)
            handleResponse.handleSuccess(res, result, "Attribute status updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    }

}