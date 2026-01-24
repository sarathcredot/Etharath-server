

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { retailerProductService } from "../../services/retailer/product"




export const retailerProductController = {



    getAllProductStock: async (req: Request, res: Response) => {
        try {
            const {
                search,
                limit = 10,
                page = 1,
                filter
            } = req.query;

            console.log(req.query)

            const result = await retailerProductService.getAllProductStock({
                search,
                page: Number(page),
                limit: Number(limit),
                filter: filter ? JSON.parse(filter as string) : {}

            });
            handleResponse.handleSuccess(res, result, "All product stock find successfully", 200);
        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },



    getStockById: async (req: Request, res: Response) => {

        try {

            console.log(req.params.stockId, '= stock id')
            const result = await retailerProductService.getStockById(req.params.stockId)

            handleResponse.handleSuccess(res, result, "Stock find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },


    getRelatedStocks: async (req: Request, res: Response) => {

        try {

            const result = await retailerProductService.getRelatedStocks(req.params.stockId)

            handleResponse.handleSuccess(res, result, "Related Stocks find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },






    getProductsByID: async (req: Request, res: Response) => {
        try {
            const { proId } = req.params;
            const result = await retailerProductService.getProductByID(proId);
            handleResponse.handleSuccess(res, result, "Product fetched successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    productStockDetailsById: async (req: Request, res: Response) => {
        try {
            const { proId } = req.params;
            const { page = 1, limit = 10 } = req.query;
            const result = await retailerProductService.productStockDetailsById(proId, Number(page), Number(limit));
            handleResponse.handleSuccess(res, result, "Product stock details fetched successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getSearchSuggestion: async (req: Request, res: Response) => {
        try {

            const { search } = req.query;
            const result = await retailerProductService.getSearchSuggestion(search as string);

            handleResponse.handleSuccess(res, result, "Search suggestion fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },


}