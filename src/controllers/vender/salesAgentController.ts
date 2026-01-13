


import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { vendorSalesAgentService } from "../../services/vender/salesAgentService";

export const vendorSalesAgentController = {


    getSalesAgents: async (req: any, res: Response) => {

        // const vendorId = req.user?.id;
        const { search, page = 1, limit = 10 } = req.query

        try {

            const result = await vendorSalesAgentService.getSalesAgents(req?.user, {
                search,
                limit,
                page
            });

            handleResponse.handleSuccess(res, result, "Sales agents fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }

    },

    createSalesAgent: async (req: any, res: Response) => {

        const data = req.body;
        // const vendorId = req.user?.id;

        console.log({ data })

        try {

            const result = await vendorSalesAgentService.createSalesAgent(req?.user, data);

            handleResponse.handleSuccess(res, result, "Sales agent created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }





    },

    getSalesAgentById: async (req: Request, res: Response) => {

        const { agentId } = req.params;

        try {

            const result = await vendorSalesAgentService.getSalesAgentById(agentId);

            handleResponse.handleSuccess(res, result, "Sales agent fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }

    },
    updateSalesAgentById: async (req: Request, res: Response) => {

        const { agentId } = req.params;
        const data = req.body;

        console.log({ data })

        try {

            const result = await vendorSalesAgentService.updateSalesAgentById(agentId, data);

            handleResponse.handleSuccess(res, result, "Sales agent fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }

    },

    isSuspendSalesAgent: async (req: Request, res: Response) => {

        const { agentId } = req.params;
        const { isSuspend } = req.body;

        try {

            const result: any = await vendorSalesAgentService.isSuspendSalesAgent(agentId, isSuspend);

            handleResponse.handleSuccess(res, result, result.message, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }

    },

    updateSalesAgentTarget: async (req: Request, res: Response) => {

        try {

            const { agentId } = req.params
            const { newTarget } = req.body


            const result: any = await vendorSalesAgentService.updateSalesAgentTarget(agentId, newTarget)

            handleResponse.handleSuccess(res, result, "Target updated", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    getSalesAgentTarget: async (req: Request, res: Response) => {

        try {

            const { id } = req.params
            const { month, year, page = 1, limit = 10, search } = req.query


            const result: any = await vendorSalesAgentService.getSalesAgentTarget(id, month, year, {
                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, result.msg, 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },




    getAllAssignedOrdersbySalesAgent: async (req: Request, res: Response) => {
        try {

            const { agentId } = req.params
            const {
                search,
                status,
                page,
                limit

            } = req.query

            const result = await vendorSalesAgentService.getAllAssignedOrdersbySalesAgent(agentId, {
                search,
                status,
                page: Number(page),
                limit: Number(limit)
            })

            handleResponse.handleSuccess(res, result, "Orders fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAllAssignedClaimsBySalesAgent: async (req: Request, res: Response) => {
        try {

            const { agentId } = req.params
            const {
                search,
                status,
                page,
                limit

            } = req.query

            const result = await vendorSalesAgentService.getAllAssignedClaimsBySalesAgent(agentId, {
                search,
                status,
                page: Number(page),
                limit: Number(limit)
            })

            handleResponse.handleSuccess(res, result, "Claims fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getallAssignedCustomersBySalesAgent: async (req: Request, res: Response) => {
        try {

            const { agentId } = req.params
            const {
                search,
                page,
                limit

            } = req.query

            const result = await vendorSalesAgentService.getallAssignedCustomersBySalesAgent(agentId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })

            handleResponse.handleSuccess(res, result, "Customers fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },


}











