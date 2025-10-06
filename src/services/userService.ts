
import { User } from "../models/user"
import { UserReqType } from "../types/userTypes"
import { SupportRequest } from "../models/support"


export type RequestDataType = {

    working_email: string,
    contact_number: string,
    subject: string,
    description?: string



}


export const userService = {

    getProfile: (id: any) => {


        return new Promise(async (resolve, reejct) => {

            try {

                const result = await User.findById({ _id: id })

                resolve(result)

            } catch (error: any) {

                reejct(error.message)
            }
        })
    },


    updateProfile: (id: any, data: UserReqType) => {


        return new Promise(async (resolve, reejct) => {

            try {

                const result = await User.findByIdAndUpdate({ _id: id }, {

                    $set: {

                        ...data
                    }
                },
                    {
                        new: true
                    }
                )

                resolve(result)

            } catch (error: any) {

                reejct(error.message)
            }
        })
    },


    sendSupportRequest: (requestData: RequestDataType, id: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const createRequest = new SupportRequest({
                    userId:id,
                    ...requestData
                })

                const result = await createRequest.save()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    }
}

















