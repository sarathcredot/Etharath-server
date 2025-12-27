

import { Request, Response } from 'express';
import { handleResponse } from "../utils/responseHandler"
import { userService } from "../services/userService"
import { priorityService } from '../services/admin/priorityService';


export const userController = {


    getProfile: async (req: any, res: Response) => {

        try {


            const result = await userService.getProfile(req?.user?._id,)
            handleResponse.handleSuccess(res, result, "data find succssfully", 200)


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    createAUser: async (req: Request, res: Response) => {
        console.log('req.body = ', req.body);

        try {

            const user = await userService.createAUser(req.body);

            handleResponse.handleSuccess(res, user, "User created successfully", 200);


        } catch (error: any) {
            console.log('error = ', error);

            handleResponse.handleError(res, "", error, 500);

        }

    },

    getPriority: async (req: any, res: Response) => {

        try {

            const { id } = req.params;

            const result = await userService.getPriority(id);

            handleResponse.handleSuccess(res, result, "Priority brands retrieved successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    updatePriority: async (req: any, res: Response) => {

        try {

            const { id } = req.params;
            const data = req.body;

            const result = await userService.updatePriority(id, data);

            handleResponse.handleSuccess(res, result, "preference updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    createPriority: async (req: any, res: Response) => {

        try {

            const { id } = req.params;
            const data = req.body;

            const result = await userService.createPriority(id, data);

            handleResponse.handleSuccess(res, result, "preference updated successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },



    updateProfile: async (req: any, res: Response) => {

        try {
            console.log(req.body, '= req body')

            const result = await userService.updateProfile(req?.user?._id, req.body)
            handleResponse.handleSuccess(res, result, "profile updated succssfully", 200)


        } catch (error: any) {
            console.log('error  ', error)

            handleResponse.handleError(res, "", error, 500)

        }
    },

    updateProfileSalesAgent: async (req: any, res: Response) => {

        try {
            console.log(req.body, '= req body')

            const result = await userService.updateProfileSalesAgent(req?.user?._id, req.body)
            handleResponse.handleSuccess(res, result, "profile updated succssfully", 200)


        } catch (error: any) {
            console.log('error  ', error)

            handleResponse.handleError(res, "", error, 500)

        }
    },


    sendSupportRequest: async (req: any, res: Response) => {


        try {

            const result = await userService.sendSupportRequest(req?.user?._id, req.body)

            handleResponse.handleSuccess(res, result, "Customer support request sent successfully.", 200)


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }

    },

    subscribeAPlanForUser: async (req: Request, res: Response) => {

        try {


            const { userId } = req.params
            const { planId, durationType } = req.body

            const result = await userService.subscribeAPlanForUser(userId, planId, durationType)

            handleResponse.handleSuccess(res, result, "successfully purchased a plan", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    }


}