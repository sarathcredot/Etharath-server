

import { warehouseService } from "../../services/vender/warehouseService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';




export const warehouseController = {


    // create a new warehouse
    createWarehouse: async (req: any, res: Response) => {

        try {

            const warehouseData = req.body;
            // const userId = req?.user?._id;

            const result = await warehouseService.createWarehouse(req?.user, warehouseData);

            handleResponse.handleSuccess(res, result, "Warehouse created successfully", 201);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // get all warehouses by vendorId
    getWarehousesByVendorId: async (req: any, res: Response) => {

        try {

            // const userId = req?.user?._id;

            const { search, page = 1, limit = 10, status } = req.query

            const result = await warehouseService.getWarehousesByVendorId(req?.user, {
                search,
                status,
                page: Number(page),
                limit: Number(limit)
            });

            handleResponse.handleSuccess(res, result, "Warehouses fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // get warehouse by id
    getWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;

            const result = await warehouseService.getWarehouseById(warehouseId);

            handleResponse.handleSuccess(res, result, "Warehouse fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // update warehouse by id
    updateWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const warehouseData = req.body;

            const result = await warehouseService.updateWarehouseById(warehouseId, warehouseData);

            handleResponse.handleSuccess(res, result, "Warehouse updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // suspend or remove suspended warehouse by id

    toggleSuspendWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const { isSuspended } = req.body;

            const result = await warehouseService.toggleSuspendWarehouseById(warehouseId, isSuspended);

            handleResponse.handleSuccess(res, result, `${isSuspended ? "Warehouse blocked successfully" : "Warehouse activated successfully"}`, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // delete warehouse by id
    deleteWarehouseById: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;

            const result = await warehouseService.deleteWarehouseById(warehouseId);

            handleResponse.handleSuccess(res, result, "Warehouse deleted successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    attachProductToWarehouse: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const { productId, stock } = req.body;

            const result = await warehouseService.attachProductToWarehouse(warehouseId, { productId, stock });

            handleResponse.handleSuccess(res, result, "Product attached to warehouse successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    // get all products in a warehouse by warehouseId

    getProductsByWarehouseId: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const { search, limit = 10, page = 1 } = req.query;

            const result = await warehouseService.getProductsByWarehouseId(warehouseId,
                {
                    search,
                    limit: Number(limit),
                    page: Number(page)

                });

            handleResponse.handleSuccess(res, result, "Products fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    updateProductStockInWarehouse: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const { productId, stock } = req.body

            const result = await warehouseService.updateProductStockInWarehouse(warehouseId, productId, stock)

            handleResponse.handleSuccess(res, result, "Products stock updated successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    updateProductStatusInWarehouse: async (req: Request, res: Response) => {

        try {

            const { warehouseId } = req.params;
            const { productId, status } = req.body

            const result = await warehouseService.updateProductStatusInWarehouse(warehouseId, productId, status)

            handleResponse.handleSuccess(res, result, "Products status updated successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    getAllwarehouse: async (req: any, res: Response) => {
        try {

            const userId = req.user._id
            const { page = 1, limit = 10, search, status } = req.query

            const result = await warehouseService.getAllWarehouse(userId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })

            handleResponse.handleSuccess(res, result, "Find all warehouseI successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    }



}
