
import { User } from "../../models/user"
import { KYC_STATUS, USER_ROLES } from "../../utils/constants"







export const CustomerServices = {

    getAllCustomers: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await User.find({ role: USER_ROLES.RETAILER, isSuspend: false, isVerified: KYC_STATUS.APPROVED })

                resolve(result)

            } catch (error: any) {

                reject(error.message)

            }
        })
    }

}