

import { instantQuoteService } from "../../services/retailer/instantQuoteService"
import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';



export const instantQuoteController = {

    CreateInstantQuote: async (req: any, res: Response) => {
        try {
            const userId = req.user._id;
            const data = req.body;

            console.log("INSTANT QUOTE DATA = ",data)

            const result = await instantQuoteService.CreateInstantQuote(userId, data);

            handleResponse.handleSuccess(res, result, "Instant quote created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },

    CreateOfficialQuote: async (req: any, res: Response) => {
        try {
            const userId = req.user._id;
            const data = req.body;

            const result = await instantQuoteService.CreateOfficialQuote(userId, data);

            handleResponse.handleSuccess(res, result, "Official quote created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },
    getAllQuotes: async (req: any, res: Response) => {
        try {
            const userId = req.user._id;

            const { filter, limit = 10, page = 1, search, } = req.query;

            const result = await instantQuoteService.getAllQuotes(userId, {
                filter,
                limit: Number(limit),
                page: Number(page),
                search
            });

            handleResponse.handleSuccess(res, result, "All quotes fetched successfully", 200);
        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },

    getUserDetails: async (req: any, res: Response) => {
        try {
            const userId = req.user._id;

            const result = await instantQuoteService.getUserDetails(userId);

            handleResponse.handleSuccess(res, result, "User details fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    },

    getAllProduct: async (req: Request, res: Response) => {
        try {
            
            const result = await instantQuoteService.getAllProduct();
           
            handleResponse.handleSuccess(res, result, "All product stock find successfully", 200);
       
        } catch (error: any) {

           
            handleResponse.handleError(res, "", error.message, 500);
        }
    },




}