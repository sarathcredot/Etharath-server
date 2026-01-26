

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { vendorCliamService } from "../../services/vender/cliamService"



export const vendorClaimController = {


    getAllClaimRequests: async (req: any, res: Response) => {
        try {
            // const userId = req.user._id; // Assuming user ID is stored in req.user
            const { search, status, limit = 10, page = 1, startDate,
                endDate } = req.query;

            const result = await vendorCliamService.getAllClaimRequests(req?.user, {
                search,
                status,
                limit: Number(limit),
                page: Number(page),
                startDate,
                endDate
            });

            handleResponse.handleSuccess(res, result, "Claims fetched successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getClaimById: async (req: Request, res: Response) => {
        try {
            const { claimId } = req.params;
            const result = await vendorCliamService.getClaimDetailsByID(claimId);
            handleResponse.handleSuccess(res, result, "Claim fetched successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    updateClaimStatus: async (req: Request, res: Response) => {
        try {
            const { claimId } = req.params;

            console.log("CLAIM REQ DATA = ", req.body)

            // const data = {
            //     status: req.body.status,
            //     attachedImgs: req.body.attachedImgs || "",
            //     assignedto: req.body.assignedto || "",
            //     checkingRemarks: req.body.checkingRemarks


            // }

            const result = await vendorCliamService.updateCliamStatus(claimId, req.body);
            handleResponse.handleSuccess(res, result, "Claim status updated successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    deleteClaimById: async (req: Request, res: Response) => {
        try {
            const { claimId } = req.params;

            const result = await vendorCliamService.deleteClaimById(claimId);
            handleResponse.handleSuccess(res, result, "Claim deleted successfully", 200);

        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    // create claim

    createCliamRequest: async (req: any, res: Response) => {

        try {

            const user = req.user;

            const result = await vendorCliamService.createCliamRequest(user, req.body)

            handleResponse.handleSuccess(res, result, "Claims created successfully", 200);

        } catch (error: any) {


            handleResponse.handleError(res, "", error, 500);

        }
    },
}
