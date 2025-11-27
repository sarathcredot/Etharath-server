
import { vendorCustomerService } from "../../services/vender/customerService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';




export const vendorCustomerController = {

    addCustomer: async (req: Request, res: Response) => {

        try {
            const { vendorId, customerId, typeOfCustomer } = req.body;
            const result = await vendorCustomerService.addCustomer(vendorId, customerId, typeOfCustomer);
            handleResponse.handleSuccess(res, result, "Customer added successfully", 201);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },

    getCustomersByVendor: async (req: Request, res: Response) => {

        try {

            const vendorId = req.params.vendorId;
            const { page = 1, limit = 10, search } = req.query;

            const data = {
                search,
                page: Number(page),
                limit: Number(limit)
            };

            const result = await vendorCustomerService.getCustomersByVendor(vendorId, data);

            handleResponse.handleSuccess(res, result, "Customers fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getCustomerDetailsById: (req: Request, res: Response) => {

        try {

            const customerId = req.params.customerId;

            const result = vendorCustomerService.getCustomerDetailsById(customerId);
            handleResponse.handleSuccess(res, result, "Customer details fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    }




}