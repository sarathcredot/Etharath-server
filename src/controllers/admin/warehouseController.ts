


import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { warehouseService } from '../../services/admin/warehouseService'






export const warehouseController = {

    getAllOrder: async (req: Request, res: Response) => {

        try {

            const { waerehouseId,
                search,
                page = 1,
                limit = 10
            } = req.params

            const result = await warehouseService.getAllOrder(waerehouseId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })
            handleResponse.handleSuccess(res, result, "Warehouse orders find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getAllClaims: async (req: Request, res: Response) => {

        try {

            const { waerehouseId,
                search,
                page = 1,
                limit = 10
            } = req.params

            const result = await warehouseService.getAllClaims(waerehouseId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })
            handleResponse.handleSuccess(res, result, "Warehouse claims find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getAllProductS: async (req: Request, res: Response) => {

        try {

            const { waerehouseId,
                search,
                page = 1,
                limit = 10
            } = req.params

            const result = await warehouseService.getAllProductS(waerehouseId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })
            handleResponse.handleSuccess(res, result, "Warehouse productsI find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    }

}