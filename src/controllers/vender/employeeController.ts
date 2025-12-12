


import { vendorEmployeeService } from "../../services/vender/employeeService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';





export const VendorEmployeeController = {

    getAllEmployees: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;

            const {
                search,
                limit = 10,
                page = 1

            } = req.query

            const result = await vendorEmployeeService.getAllEmployees(userId, {
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "All employees fetched successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },

    createEmployee: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;

            const data = {
                ...req.body,
                vendorId: userId

            }

            const result = await vendorEmployeeService.createEmployee(data)

            handleResponse.handleSuccess(res, result, "Employee created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getEmployeeDetailsById: async(req: Request, res: Response) => {

        try {

            const { employeeId } = req.params

           

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    }

}