
import { addsService } from "../../../services/admin/cms/addsService"
import { Request, Response } from 'express';
import { handleResponse } from "../../../utils/responseHandler"






export const addController = {

    createAdds: async (req: Request, res: Response) => {

        try {

            const result = await addsService.createAdds(req.body)

            handleResponse.handleSuccess(res, result, "Advertisement created successfully ", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAdds: async (req: Request, res: Response) => {

        try {

            const result = await addsService.getAdds()

            handleResponse.handleSuccess(res, result, "Find all Advertisement successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAddById: async (req: Request, res: Response) => {

        try {

            const { id } = req.params

            const result = await addsService.getAddById(id)

            handleResponse.handleSuccess(res, result, " Advertisement Find  successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    deleteAdd: async (req: Request, res: Response) => {

        try {

            const { id } = req.params

            const result = await addsService.deleteAdd(id)

            handleResponse.handleSuccess(res, result, " Advertisement deleted  successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    UpdateStatus: async (req: Request, res: Response) => {

        try {

            const { id } = req.params
            const { status } = req.body


            const result = await addsService.UpdateStatus(id, status)

            const message =
                status === false
                    ? "Advertisement activated successfully"
                    : "Advertisement deactivated successfully";

            handleResponse.handleSuccess(res, result, message, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },



}

