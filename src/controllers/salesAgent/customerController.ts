
import { CustomerServices } from "../../services/salesAgent/customersService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';





export const customerController = {

    getAllCustomers: async (req: any, res: Response) => {
        try {
           
            const result = await CustomerServices.getAllCustomers()

            handleResponse.handleSuccess(res, result, "Dashboard data find successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    }
}