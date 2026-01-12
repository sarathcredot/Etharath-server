
import { Request, Response } from "express"
import { handleResponse } from "../../utils/responseHandler"
import { authService } from "../../services/auth/auth"


export const authController = {


    register: async (req: Request, res: Response) => {

        try {


            const result = await authService.register(req.body)

            handleResponse.handleSuccess(res, result, "user registered successfully", 200)


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },


    login: async (req: Request, res: Response) => {

        try {

            const result: any = await authService.login(req.body)
            handleResponse.handleSuccess(res, result, result.message, 200)

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }

    },



    verifyOtp: async (req: Request, res: Response) => {

        try {

            const result = await authService.verifyOtp(req.body)
            handleResponse.handleSuccess(res, result, "OTP verified successfully", 200)


        } catch (error: any) {


            handleResponse.handleError(res, "", error, 500)

        }
    },


    forgetPassword: async (req: Request, res: Response) => {

        try {

            const {emailOrPhoneNumber}=req.body

            const result = await authService.forgetPassword(emailOrPhoneNumber)
            handleResponse.handleSuccess(res, result, "OTP sent to your registered email", 200)

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    otpVerifyForResetPassword: async (req: Request, res: Response) => {

        try {

            const result = await authService.otpVerifyForResetPassword(req.body)
            handleResponse.handleSuccess(res, result, "OTP verified successfully", 200)

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },

    resetPassword: async (req: Request, res: Response) => {

        try {

            const result = await authService.resetPassword(req.body)
            handleResponse.handleSuccess(res, result, "Password reseted successfully", 200)

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },
    requestRegisterOtp: async (req: Request, res: Response) => {

        try {
            const { emailOrPhoneNumber } = req.body

            if (!emailOrPhoneNumber) {
                throw new Error("Phone number is required");
            }

            const result = await authService.requestRegisterOtp(emailOrPhoneNumber)
            handleResponse.handleSuccess(res, result, "OTP sended successfully", 200)

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)
        }
    },


}