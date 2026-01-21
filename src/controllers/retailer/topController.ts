

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { topServiceByRetailer } from "../../services/retailer/topServices"





export const topController = {

    getTopVendors: async (req: Request, res: Response) => {

        const { limit, sort, search, location } = req.query;
        const locations = Array.isArray(location)
            ? location.map(String)
            : location
                ? [String(location)]
                : [];

        try {

            const result = await topServiceByRetailer.getVendors(
                limit ? Number(limit) : 10,
                sort,
                search,
                locations
            );

            handleResponse.handleSuccess(res, result, "Top Vendors find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getVendorsId: async (req: Request, res: Response) => {

        const { id } = req.params;

        try {

            const result = await topServiceByRetailer.getVendorsId(id);

            handleResponse.handleSuccess(res, result, "Vendor find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getVendorsAllProducts: async (req: Request, res: Response) => {

        const { id } = req.params;

        try {

            const { search, limit = 10, page = 1, filter } = req.query

            const result = await topServiceByRetailer.getVendorsAllProducts(id, {
                search,
                limit: Number(limit),
                filter,
                page: Number(page)
            });

            handleResponse.handleSuccess(res, result, "Vendor products find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getVendorAllWarehouse: async (req: Request, res: Response) => {

        const { id } = req.params;

        try {

            const { search, limit = 10, page = 1 } = req.query

            const result = await topServiceByRetailer.getVendorAllWarehouse(id, {
                search,
                limit: Number(limit),
                page: Number(page)
            });

            handleResponse.handleSuccess(res, result, "Vendor warehouses find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },


    getVendorExperts: async (req: Request, res: Response) => {

        const { id } = req.params;

        try {

            const { search, limit = 10, page = 1, filter } = req.query

            const result = await topServiceByRetailer.getVendorExperts(id, {
                search,
                filter,
                limit: Number(limit),
                page: Number(page)
            });

            handleResponse.handleSuccess(res, result, "Vendor experts find successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },








}
