
import { customerService } from "../../services/salesAgent/customerService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';





export const customerController = {

    getAllCustomers: async (req: any, res: Response) => {
        try {

            const userId = req.user.id;
            const result = await customerService.getAllCustomers(userId, req.body)

            handleResponse.handleSuccess(res, result, "Customers fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },

    getCustomerDetails: async (req: any, res: Response) => {
        try {
            const userId = req.user.id;
            const customerId = req.params.id;
            const result = await customerService.getCustomerDetails(userId, customerId);

            handleResponse.handleSuccess(res, result, "Customer details fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },

    getCustomerOrderAndClaims: async (req: any, res: Response) => {
        try {
            const userId = req.user.id;
            const { page = 1,
                limit = 10,
                search,
                status,
                type,
            } = req.query

            const result = await customerService.getCustomerOrderAndClaims(userId, type, {
                page: Number(page),
                limit: Number(limit),
                search,
                status,
            });

            handleResponse.handleSuccess(res, result, "Customer order and claims fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },



}