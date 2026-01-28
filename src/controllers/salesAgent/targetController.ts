



import { targetService } from "../../services/salesAgent/targetService"
import { Request, Response } from 'express';
import { handleResponse } from "../../utils/responseHandler"




export const targetController = {

    getmonthlyTargetSummary: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { year, month } = req.query

            const result = await targetService.getmonthlyTargetSummary(userId, month, year)

            handleResponse.handleSuccess(res, result, "Target summery find successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    // getallOrdersThisDate: async (req: any, res: Response) => {
    //     try {

    //         const userId = req.user._id;
    //         const { year, month, search,
    //             page = 1,
    //             limit = 10,
    //             status,

    //         } = req.query

    //         const result = await targetService.getallOrdersThisDate(userId, month, year, {
    //             page: Number(page),
    //             limit: Number(limit),
    //             search,
    //             status
    //         })
    //         handleResponse.handleSuccess(res, result, "Orders find successfully", 200);



    //     } catch (error: any) {

    //         handleResponse.handleError(res, "", error.message, 500);

    //     }


    // },

    // getallClThisDate: async (req: any, res: Response) => {
    //     try {

    //         const userId = req.user._id;
    //         const { year, month, search,
    //             page = 1,
    //             limit = 10,
    //             status,

    //         } = req.query

    //         const result = await targetService.getallClThisDate(userId, month, year, {
    //             page: Number(page),
    //             limit: Number(limit),
    //             search,
    //             status
    //         })
    //         handleResponse.handleSuccess(res, result, "Claim find successfully", 200);
    //     } catch (error: any) {

    //         handleResponse.handleError(res, "", error.message, 500);

    //     }


    // },


    getOrderAndClaimHistory: async (req: any, res: Response) => {
        try {

            const userId = req.user._id;
            const { year, month, search,
                page = 1,
                limit = 10,
                status,
                type

            } = req.query

            const result = await targetService.getOrderAndClaimHistory(userId, month, year, type, {
                page: Number(page),
                limit: Number(limit),
                search,
                status
            })
            handleResponse.handleSuccess(res, result, "Orders and Claim  find successfully", 200);



        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }


    },



}

