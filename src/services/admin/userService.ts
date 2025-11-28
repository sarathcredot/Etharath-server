import { User } from "../../models/user";
import { USER_ROLES, KYC_STATUS } from "../../utils/constants"
import { UserReqType, IcreateUser } from "../../types/userTypes"
import { Kyc } from "../../models/kyc";
import { Priority } from "../../models/priority"



export const

    adminUserService = {


        // create user

        createAUser_new: (data: IcreateUser) => {

            return new Promise(async (resolve, reject) => {

                try {

                    // check  phone number and email already exist


                    const checkAccountDetialExist = await User.findOne({
                        $or: [
                            { email: data?.accountDetails?.phoneNumber },
                            { phoneNumber: data?.accountDetails?.email }
                        ]
                    });

                    if (checkAccountDetialExist) {

                        throw new Error("User already exists with this email or phone number");
                    }

                    const checkKycDetialExist = await Kyc.findOne({
                        $or: [
                            { email: data?.businessDetails.email },
                            { phoneNumber: data?.businessDetails?.phoneNumber },
                            { tradeLicenseNumber: data?.businessDetails?.tradeLicenseNumber }
                        ]
                    });

                    if (checkKycDetialExist) {

                        throw new Error("KYC already exists with this email or phone number or trade license number");
                    }

                    const createUser = new User({
                        ...data?.accountDetails,
                        role: data?.accountDetails?.role,
                        isSuspend: false
                    });
                    const user = await createUser.save();

                    const createKyc = new Kyc({
                        ...data?.businessDetails,
                        createdBy: user?._id,
                        kycStatus: KYC_STATUS.APPROVED
                    });

                    const kyc = await createKyc.save();

                    const createPriority = new Priority(
                        {
                            ...data?.preferencesDetails,
                            userId: user?._id
                        }
                    );

                    await createPriority.save();

                    resolve({})

                } catch (error: any) {

                    reject(error.message)

                }
            })


        },

        createAUser: async (data: any) => {

            return new Promise(async (resolve, reject) => {

                try {

                    const checkAccountDetialExist = await User.findOne({
                        $or: [
                            { email: data?.email },
                            { phoneNumber: data?.phoneNumber }
                        ]
                    });

                    if (checkAccountDetialExist) {

                        throw new Error("User already exists with this email or phone number");
                    }

                    const createUser = new User({
                        ...data,
                        role: data?.role,
                        isSuspend: false
                    });

                    const user = await createUser.save();

                    resolve(user)

                } catch (error: any) {

                    reject(error.message)
                }
            })
        },



        getAllUsers: async (role: string) => {
            return new Promise(async (resolve, reject) => {
                try {
<<<<<<< HEAD
                    const venders = await User.find({ role: role }).sort({ createdAt: -1 });
                    resolve(venders);
                } catch (error) {
=======
            const users = await User.aggregate([
                {
                    $match: { role: role }
                },
                {
                    $sort: { createdAt: -1 }
                },
                {
                    $lookup: {
                        from: "kycs",          // KYC collection name (check DB: usually 'kycs')
                        localField: "_id",
                        foreignField: "createdBy",
                        as: "kycDetails"
                    }
                },
                { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } }
            ]);

        resolve(users);
    } catch (error) {
>>>>>>> 4760f2a25de436efc8d2053b9fe69b6abaf0bdb9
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




