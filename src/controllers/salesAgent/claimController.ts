

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { salesAgentClaimService } from "../../services/salesAgent/claimService"




export const salesAgentClaimController = {

    getAllClaimsByLocation: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;


            const {
                search,
                limit = 10,
                page = 1 } = req.query;

            const result = await salesAgentClaimService.getAllClaimsByLocation(userId, {

                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Claims find successfully", 200);


        } catch (error: any) {


            handleResponse.handleError(res, "", error, 500);


        }

    },


    getAllAssignedMyClaims: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;


            const {
                search,
                limit = 10,
                status,
                page = 1 } = req.query;

            const result = await salesAgentClaimService.getAllAssignedMyClaims(userId, {

                search,
                status,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);


        }
    },

    getAllAssignedMyClaimsHistory: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;


            const {
                search,
                limit = 10,
                status,
                page = 1 } = req.query;

            const result = await salesAgentClaimService.getAllAssignedMyClaimsHistory(userId, {

                search,
                status,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);


        }
    },

    getClaimDetailsByID: async (req: any, res: Response) => {


        try {

            const { claimId } = req.params;

            const result = await salesAgentClaimService.getClaimDetailsByID(claimId)

            handleResponse.handleSuccess(res, result);



        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);


        }
    },


    updateCliamStatus: async (req: any, res: Response) => {

        try {

            const { claimId } = req.params;



            // const data = {
            //     status: req.body.status,
            //     salesAgentAttchedImgUrls: req.body.salesAgentAttchedImgUrls,
            //     checkingRemarks: req.body.checkingRemarks,




            // }


            const result = await salesAgentClaimService.updateCliamStatus(claimId, req.body)

            handleResponse.handleSuccess(res, result);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    },

    claimSelfAssigned: async (req: any, res: Response) => {

        try {

            const { claimId } = req.params;
            const userId = req.user._id;

            const result = await salesAgentClaimService.claimSelfAssigned(userId, claimId)

            handleResponse.handleSuccess(res, result, "Assigned Claim fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    claimSelfDrop: async (req: any, res: Response) => {

        try {

            const { claimId } = req.params;
            const userId = req.user._id;

            const result = await salesAgentClaimService.claimSelfDrop(userId, claimId)

            handleResponse.handleSuccess(res, result, "Claim droped successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }

    },


    // create claim

    createCliamRequest: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;

            const result = await salesAgentClaimService.createCliamRequest(userId, req.body)

            handleResponse.handleSuccess(res, result, "Claims created successfully", 200);

        } catch (error: any) {


            handleResponse.handleError(res, "", error, 500);

        }
    },


    getAllCreatedClaims: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;


            const {
                search,
                limit = 10,
                page = 1 } = req.query;

            const result = await salesAgentClaimService.getAllCreatedClaims(userId, {

                search,
                limit: Number(limit),
                page: Number(page)
            })

            handleResponse.handleSuccess(res, result, "Claims find successfully", 200);


        } catch (error: any) {


            handleResponse.handleError(res, "", error, 500);


        }

    },



}