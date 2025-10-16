import { User } from "../../models/user";
import { USER_ROLES } from "../../utils/constants"
import { UserReqType } from "../../types/userTypes"
import { Kyc } from "../../models/kyc";



export const

    adminUserService = {

        getAllUsers: async (role: string) => {
            return new Promise(async (resolve, reject) => {
                try {
                    const venders = await User.find({ role: role });
                    resolve(venders);
                } catch (error) {
                    reject(error);
                }
            });
        },

        getUserById: async (id: string) => {
            return new Promise(async (resolve, reject) => {
                try {
                    // Fetch the user
                    const user = await User.findById(id).lean(); // lean() gives plain JS object

                    if (!user) {
                        return resolve(null); // user not found
                    }

                    // Check role and fetch KYC if needed
                    if (user.role === USER_ROLES.VENDER || user.role === USER_ROLES.RETAILER) {
                        // If KYC is a separate collection referenced by kycId
                        const kycDetails = await Kyc.findOne({ createdBy: user._id }).lean();
                        (user as any).kyc = kycDetails || null;
                    }

                    resolve(user);
                }

                catch (error) {
                    reject(error);
                }
            });
        },

        updateUserById: async (id: string, data: UserReqType) => {
            return new Promise(async (resolve, reject) => {
                try {
                    const vender = await User.findByIdAndUpdate(id, data, { new: true });
                    resolve(vender);
                }
                catch (error) {
                    reject(error);
                }
            });

        },

        isSuspendUserById: async (id: string, data: any) => {
            return new Promise(async (resolve, reject) => {
                try {
                    const vender = await User.findByIdAndUpdate(id, { isSuspend: data.isSuspend }, { new: true });
                    resolve(vender);
                }
                catch (error) {
                    reject(error);
                }
            });
        },

        createUser: async (data: UserReqType) => {
            return new Promise(async (resolve, reject) => {
                try {
                    const existUser = await User.findOne(
                        {
                            $or: [
                                { email: data.email },
                                { phoneNumber: data.phoneNumber }
                            ]
                        }
                    );

                    if (existUser) {
                        throw new Error("user already exists with this email or phone number");
                    }
                    const user = await User.create(
                        {
                            ...data,
                            role: data.role,
                            isSuspend: false
                        }
                    );
                    resolve(user);
                }
                catch (error) {
                    reject(error);
                }
            });
        },

        deleteUserById: async (id: string) => {
            return new Promise(async (resolve, reject) => {
                try {
                    const user = await User.findByIdAndUpdate({ id },

                        {
                            $set: {
                                isAccount_deleted: true,
                                email: `deleted_${Date.now()}_${Math.random().toString(36).substring(2, 15)}@example.com`,
                                phoneNumber: `0000000000${Date.now()}${Math.random().toString(36).substring(2, 15)}`
                            }
                        },
                        { new: true }

                    );

                    if (!user) {

                        throw new Error("User not found");
                    }

                    resolve(user);
                }
                catch (error: any) {
                    
                    reject(error.message);
                }
            });
        }



    }




