

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from "express"
import { adminKycService } from "../../services/admin/kycService"

export const
    adminKycController = {

        getAllKyc: async (req: Request, res: Response) => {

            try {

                const result = await adminKycService.getAllKyc()

                handleResponse.handleSuccess(res, result, "find all kyc details succssfully", 200)


            } catch (error: any) {

                

                handleResponse.handleError(res, "", error, 500)

            }

        },

        getUserKycDetails: async (req: any, res: Response) => {

            try {

                const { id } = req.params
                console.log("params", id)
                const result = await adminKycService.getUserKycDetails(id)
                handleResponse.handleSuccess(res, result, "find kyc details succssfully", 200)

            } catch (error: any) {

                handleResponse.handleError(res, "", error, 500)
            }

        },
        createUserKycDetails: async (req: any, res: Response) => {
            console.log('req.body = ', req.body,req.params);
            try {

                const { id } = req.params

                console.log("params", id)

                const data = {
                    createdBy: id,
                    kycDetails: req.body
                }

                console.log('data = ', data);
                const result = await adminKycService.createKyc(data)

                handleResponse.handleSuccess(res, result, "create kyc succssfully", 200)

            } catch (error: any) {
                console.log('error = ', error);
                handleResponse.handleError(res, "", error, 400)
            }

        },
        updateUserKycDetails: async (req: any, res: Response) => {

            try {
                const { id } = req.params
                const data = {
                    createdBy: id,
                    kycDetails: req.body
                }

                const result = await adminKycService.updateKyc(data)

                handleResponse.handleSuccess(res, result, "kyc updated succssfully", 200)


            } catch (error: any) {

                handleResponse.handleError(res, "", error, 500)

            }
        },
        kycVerification: async (req: any, res: Response) => {

            try {

                const { id } = req.params
                const data = {

                    id,
                    status: req.body.status
                }

                const result: any = await adminKycService.kycVerification(data)
                handleResponse.handleSuccess(res, result.data, result.message, 200)

            } catch (error: any) {

                handleResponse.handleError(res, "", error, 500)
            }

        },

        deleteUserKycDetails: async (req: any, res: Response) => {



            try {
                const { id } = req.params
                const result = await adminKycService.deleteKyc(id)
                handleResponse.handleSuccess(res, result, "kyc deleted succssfully", 200)

            } catch (error: any) {

                handleResponse.handleError(res, "", error, 500)

            }
        }
    }




