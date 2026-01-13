

import { Request, Response } from 'express';
import { handleResponse } from "../../utils/responseHandler"
import { adminUserService } from "../../services/admin/userService";
import { adminVendorServices } from "../../services/admin/vendorService"
import { adminRetailerServices } from "../../services/admin/retailerService"
import { adminSalesAgentService } from "../../services/admin/salesAgentService"
import { priorityService } from "../../services/admin/priorityService"



export const adminUserController = {

    createAUser: async (req: Request, res: Response) => {
        console.log('req.body = ', req.body);

        try {

            const user = await adminUserService.createAUser(req.body);

            handleResponse.handleSuccess(res, user, "User created successfully", 200);


        } catch (error: any) {
            console.log('error = ', error);

            handleResponse.handleError(res, "", error, 500);

        }

    },




    getAllUsers: async (req: any, res: Response) => {
        try {

            const { role, limit = 10, page = 1, search, status, isSuspend } = req.query;

            const venders = await adminUserService.getAllUsers(role, {
                limit: Number(limit),
                page: Number(page),
                search,
                status,
                isSuspend
            });

            handleResponse.handleSuccess(res, venders, `Fetched all ${req.query.role} successfully`, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAllDeletedUsers: async (req: any, res: Response) => {
        try {

            const { role, limit = 10, page = 1, search, status, isSuspend } = req.query;

            const venders = await adminUserService.getAllDeletedUsers(role, {
                limit: Number(limit),
                page: Number(page),
                search,
                status,
                isSuspend
            });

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
            const { isSuspend } = req.body
            const vender = await adminUserService.isSuspendUserById(id, req.body);
            const message = isSuspend ? "Account has been suspended successfully"
                : "Account has been activated successfully";

            handleResponse.handleSuccess(res, vender, message, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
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


    getCustomersByVendor: async (req: any, res: Response) => {

        try {

            // const vendorId = req.params.vendorId;
            const { id } = req.params
            const { page = 1, limit = 10, search, status } = req.query;

            const data = {
                search,
                status,
                page: Number(page),
                limit: Number(limit)
            };

            const result = await adminVendorServices.getVendorAllCustomers(id, data);

            handleResponse.handleSuccess(res, result, "Customers fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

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

    getSalesAgentTarget: async (req: Request, res: Response) => {

        try {

            const { id } = req.params
            const { month, year, page = 1, limit = 10, search } = req.query


            const result: any = await adminSalesAgentService.getSalesAgentTarget(id, month, year, {
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, result.msg, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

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


    deleteAgent: async (req: Request, res: Response) => {

        try {

            const { id } = req.params;
            const user = await adminUserService.deleteAgent(id);
            handleResponse.handleSuccess(res, user, "Sales agent deleted successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },




    getVendorUnderAllSalesAgent: async (req: Request, res: Response) => {

        try {

            const { id } = req.params

            const { search,
                status,
                limit = 10,
                page = 1 } = req.query
            const result = await adminVendorServices.getVendorUnderAllSalesAgent(id, {

                search,
                status,
                limit: Number(limit),
                page: Number(page)
            })

            console.log("sales", result)

            handleResponse.handleSuccess(res, result, "Sales agent vendors find successfully", 200);

        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getVendorUnderAllClaim: async (req: Request, res: Response) => {

        try {
            const { id } = req.params

            console.log("claim", id)

            const {
                search,
                limit = 10,
                page = 1 } = req.query

            const result = await adminVendorServices.getVendorUnderAllClaim(id, {

                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Vendor all ClaimI find successfully", 200);


        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getRetailerUnderAllClaim: async (req: Request, res: Response) => {

        try {
            const { id } = req.params

            console.log("claim", id)

            const {
                search,
                limit = 10,
                page = 1 } = req.query

            const result = await adminRetailerServices.getRetailerUnderAllClaim(id, {

                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Vendor all ClaimI find successfully", 200);


        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);

        }
    },


    getVendorAllWarehouse: async (req: Request, res: Response) => {

        try {

            const { id } = req.params

            const {
                search,
                status,
                limit = 10,
                page = 1 } = req.query

            const result = await adminVendorServices.getVendorAllWarehouse(id, {

                search,
                status,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Vendor all warehouses find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getWarehouseDetailsById: async (req: Request, res: Response) => {
        try {

            const { warehouseId } = req.params


            const result = await adminVendorServices.getWarehouseDetailsById(warehouseId)

            handleResponse.handleSuccess(res, result, "Warehouse find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }


    },

    createAWarehouse: async (req: Request, res: Response) => {

        try {

            const { id } = req.params


            const result = await adminVendorServices.createAWarehouse(id, req.body)

            handleResponse.handleSuccess(res, result, "Warehouse created find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }

    },

    // update warehouse by id
    updateWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const warehouseData = req.body;

            const result = await adminVendorServices.updateWarehouseById(warehouseId, warehouseData);

            handleResponse.handleSuccess(res, result, "Warehouse updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // suspend or remove suspended warehouse by id

    toggleSuspendWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const { issuspend } = req.body;

            const result = await adminVendorServices.toggleSuspendWarehouseById(warehouseId, issuspend);
            const message = issuspend ? "Account has been suspended successfully"
                : "Account has been activated successfully";


            handleResponse.handleSuccess(res, result, message, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // delete warehouse by id
    deleteWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;

            const result = await adminVendorServices.deleteWarehouseById(warehouseId);

            handleResponse.handleSuccess(res, result, "Warehouse deleted successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },



    // add user account priority brands

    getPriority: async (req: any, res: Response) => {

        try {

            const { id } = req.params;

            const result = await priorityService.getPriority(id);

            handleResponse.handleSuccess(res, result, "Priority brands retrieved successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    updatePriority: async (req: any, res: Response) => {

        try {

            const { id } = req.params;
            const data = req.body;

            const result = await priorityService.updatePriority(id, data);

            handleResponse.handleSuccess(res, result, "preference updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    }





}
