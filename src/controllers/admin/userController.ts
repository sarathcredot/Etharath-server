

import { Request, Response } from 'express';
import { handleResponse } from "../../utils/responseHandler"
import { adminUserService } from "../../services/admin/userService";
import { adminVendorServices } from "../../services/admin/vendorService"
import { adminRetailerServices } from "../../services/admin/retailerService"
import { adminSalesAgentService } from "../../services/admin/salesAgentService"
import { brandPriorityService } from "../../services/admin/brandpriorityService.ts"



export const adminUserController = {


    getAllUsers: async (req: any, res: Response) => {
        try {
            const venders = await adminUserService.getAllUsers(req.query.role);
            handleResponse.handleSuccess(res, venders, `Fetched all ${req.query.role} successfully`, 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error, 500);
        }
    },



    getUserById: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const vender = await adminUserService.getUserById(id);
            handleResponse.handleSuccess(res, vender, "Fetched details successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error, 500);
        }
    },
    updateUserById: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const vender = await adminUserService.updateUserById(id, req.body);
            handleResponse.handleSuccess(res, vender, "Updated details successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error, 500);
        }
    },
    isSuspendUserById: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const vender = await adminUserService.isSuspendUserById(id, req.body);
            handleResponse.handleSuccess(res, vender, "updated successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error, 500);
        }
    },
    createAuser: async (req: Request, res: Response) => {
        try {
            const vender = await adminUserService.createUser(req.body);
            handleResponse.handleSuccess(res, vender, "Created successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    getVendorAllStocks: async (req: Request, res: Response) => {


        try {

            const { id } = req.params

            const { search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query

            const result = await adminVendorServices.getVendorAllStocks(id, {
                status,
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Vendor stocks find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getVendorAllOrders: async (req: Request, res: Response) => {


        try {

            const { id } = req.params

            const { search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query

            const result = await adminVendorServices.getVendorAllOrders(id, {
                status,
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Vendor orders find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getRetailerAllOrders: async (req: Request, res: Response) => {

        try {

            const { id } = req.params

            const { search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query

            const result = await adminRetailerServices.getRetailerAllOrders(id, {
                status,
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Retails orders find successfully", 200);


        } catch (error: any) {


            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getSalesAgentAssignedAllOrders: async (req: Request, res: Response) => {

        try {

            const { id } = req.params
            const { search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query


            const result = await adminSalesAgentService.getAssignedOrders(id, {

                status,
                search,
                limit: Number(limit),
                page: Number(page)


            })

            handleResponse.handleSuccess(res, result, "Agent all assigned orders find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },

    getSalesAgentAssignedAllClaims: async (req: Request, res: Response) => {

        try {


            const { id } = req.params
            const { search,
                status,
                isSuspend,
                limit = 10,
                page = 1 } = req.query


            const result = await adminSalesAgentService.getAssignedClaims(id, {

                status,
                search,
                limit: Number(limit),
                page: Number(page)


            })

            handleResponse.handleSuccess(res, result, "Agent all assigned calims find successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },

    deleteUserById: async (req: Request, res: Response) => {

        try {

            const { id } = req.params;
            const user = await adminUserService.deleteUserById(id);
            handleResponse.handleSuccess(res, user, "User deleted successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },

    getVendorUnderAllSalesAgent: async (req: Request, res: Response) => {

        try {

            const { id } = req.params

            const { search,

                limit = 10,
                page = 1 } = req.query
            const result = await adminVendorServices.getVendorUnderAllSalesAgent(id, {

                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Sales agent vendors find successfully", 200);

        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    // add user account priority brands

    addPriorityBrands: async (req: any, res: Response) => {

        try {


            const { id } = req.params;

            const result = await brandPriorityService.addPriorityBrands(id, req.body);

            handleResponse.handleSuccess(res, result, "Priority brands added successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    getPriorityBrands: async (req: any, res: Response) => {

        try {

            const { id } = req.params;

            const result = await brandPriorityService.getPriorityBrands(id);

            handleResponse.handleSuccess(res, result, "Priority brands retrieved successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    removeBrandPriority: async (req: any, res: Response) => {

        try {

            const { id, brandId } = req.params;

            const result = await brandPriorityService.removeBrandPriority(id, brandId);

            handleResponse.handleSuccess(res, result, "Priority brand removed successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    }





}
