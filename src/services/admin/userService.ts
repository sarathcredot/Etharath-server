import { User } from "../../models/user";
import { USER_ROLES, KYC_STATUS, VERIFY_STATUS } from "../../utils/constants"
import { UserReqType, IcreateUser } from "../../types/userTypes"
import { Kyc } from "../../models/kyc";
import { Priority } from "../../models/priority"
import { emailService } from "../emailService";
import { GetallArrgu } from "../../types/product";
import { TargetSalesAgent } from "../../models/targetSalesAgent";
import moment from "moment";
import { sentEmail } from "../emailJsService";



export const

    adminUserService = {


        // create user

        createAUser_new: (data: IcreateUser) => {

            return new Promise(async (resolve, reject) => {

                try {

                    // check  phone number and email already exist


                    const checkAccountDetialExist = await User.findOne({
                        $or: [
                            { email: data?.accountDetails?.email },
                            { phoneNumber: data?.accountDetails?.phoneNumber }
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

                    console.log("user created")



                    // chekc is this user sales agent 

                    if (user?.role === USER_ROLES.SALES_EXECUTIVE) {

                        const startDate = moment().startOf("month").toDate();
                        const endDate = moment().endOf("month").toDate();


                        const newTargetDoc = new TargetSalesAgent({
                            salesAgentId: user._id,
                            targets: [
                                {
                                    startDate,
                                    endDate,
                                    target: data.salesAgentTarget || 0,
                                    achievement: 0,
                                    status: "pending"
                                }
                            ]
                        });

                        await newTargetDoc.save();
                    }

                    // sent mail

                    if (user.role === USER_ROLES.RETAILER) {

                        await sentEmail({
                            to: user?.email,
                            subject: "Welcome to Etarath – Your Account  Has Been Successfully Created",
                            html: ` <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
        style="background-color:#f4f6f8; padding:20px 0; margin:0;">
        <tr>
            <td align="center" style="padding:0 12px;">

                <!--[if mso]>
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0">
        <tr><td>
      <![endif]-->

                <table role="presentation" cellpadding="0" cellspacing="0" border="0"
                    style="width:100%; max-width:600px; background:#ffffff; border-radius:8px; overflow:hidden; margin:0 auto;">

                    <style>
                        @media screen and (max-width: 620px) {
                            .px {
                                padding-left: 16px !important;
                                padding-right: 16px !important;
                            }

                            .py {
                                padding-top: 16px !important;
                                padding-bottom: 16px !important;
                            }

                            .h2 {
                                font-size: 20px !important;
                                line-height: 26px !important;
                            }

                            .text {
                                font-size: 15px !important;
                                line-height: 22px !important;
                            }
                        }
                    </style>

                    <!-- Header -->
                    <tr>
                        <td style="background:#FF600F; padding:20px; text-align:center;" class="px">
                            <h2 class="h2"
                                style="margin:0; color:#000000; font-size:22px; line-height:28px; font-family:Arial, Helvetica, sans-serif;">
                                Welcome to Etarath
                            </h2>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td class="px py"
                            style="padding:25px 30px; color:#333333; font-size:15px; line-height:1.6; font-family:Arial, Helvetica, sans-serif;">

                            <p class="text">Dear <strong>${user?.userName}</strong>,</p>

                            <p class="text">
                                We are pleased to inform you that your <strong>Etarath</strong> account has been
                                successfully
                                created by our admin team.
                            </p>

                            <p class="text">
                                You can now log in to your dashboard and start exploring our B2B tyre trading platform.
                            </p>

                            <!-- Login Button -->
                            <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"
                                style="margin:22px auto;">
                                <tr>
                                    <td align="center" bgcolor="#FF600F" style="border-radius:4px;">
                                        <a href="https://rpanel.etarath.ai/" target="_blank" style="display:inline-block; padding:12px 26px; font-family:Arial, Helvetica, sans-serif;
                     font-size:15px; font-weight:bold; color:#000000; text-decoration:none;">
                                            Login to Etarath
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <h3 style="font-size:16px; margin-top:20px;">Your Login Details:</h3>

                            <p class="text">
                                <strong>Registered phoneNumber:</strong> ${user?.phoneNumber}
                            </p>

                            <p class="text" style="margin-top:20px;">
                                If you have any questions or need assistance, feel free to contact our support team.
                            </p>

                            <p class="text">
                                Welcome to Etarath!<br>
                                <strong>Team Etarath</strong>
                            </p>

                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background:#f7f8fa; padding:12px; text-align:center; font-size:12px; color:#777;">
                            © 2025 Etarath. All rights reserved.
                        </td>
                    </tr>

                </table>

                <!--[if mso]>
        </td></tr>
      </table>
      <![endif]-->

            </td>
        </tr>
    </table>`
                        })
                    }


                    resolve(user)

                } catch (error: any) {

                    reject(error.message)
                }
            })
        },



        getAllUsers: async (role: string, { search, status, limit, page, isSuspend }: GetallArrgu) => {
            return new Promise(async (resolve, reject) => {
                try {


                    const query: any = { role: role, isAccount_deleted: false };

                    if (role !== USER_ROLES.VENDER) {

                        if (search) {

                            query.$or = [
                                { userName: { $regex: search, $options: 'i' } },
                                { email: { $regex: search, $options: 'i' } },
                                { phoneNumber: { $regex: search, $options: 'i' } },
                            ]
                        }
                    }

                    if (isSuspend && isSuspend !== "all") {
                        if (isSuspend === "active") {

                            query.isSuspend = false
                        } else {
                            query.isSuspend = true
                        }
                    }


                    if (status && status !== "all") {


                        query.isVerified = status


                    }


                    const skip = (page - 1) * limit;


                    const pipeline: any[] = [
                        { $match: query },
                        { $sort: { createdAt: -1 } },
                        {
                            $lookup: {
                                from: "kycs",          // KYC collection name (check DB: usually 'kycs')
                                localField: "_id",
                                foreignField: "createdBy",
                                as: "kycDetails"
                            }
                        },
                        { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                    ];

                    if (role === USER_ROLES.VENDER) {
                        if (search) {
                            pipeline.push({
                                $match: {
                                    $or: [
                                        { "kycDetails.business_name": { $regex: search, $options: "i" } },
                                        { "kycDetails.shop_name": { $regex: search, $options: "i" } },
                                        { "kycDetails.email": { $regex: search, $options: "i" } },
                                        { "kycDetails.phoneNumber": { $regex: search, $options: "i" } },

                                    ],
                                },
                            });
                        }
                    }

                    const datapipeline: any = [...pipeline,
                    { $skip: skip },
                    { $limit: limit }
                    ];

                    const countpipeline: any = [...pipeline,
                    { $count: "total" }
                    ];

                    const [users, totalCount] = await Promise.all([
                        User.aggregate(datapipeline),
                        User.aggregate(countpipeline)
                    ]);

                    const total = totalCount[0] ? totalCount[0].total : 0;

                    resolve({

                        result: users,
                        total,
                        currentPage: page,
                        totalPages: Math.ceil(total / limit),
                        message: "Users fetched successfully",

                    });

                    console.log("users fetched successfully", users.length);
                } catch (error) {
                    reject(error);
                }
            });
        },


        getAllDeletedUsers: async (role: string, { search, status, limit, page, isSuspend }: GetallArrgu) => {
            return new Promise(async (resolve, reject) => {
                try {


                    const query: any = { role: role, isAccount_deleted: true };

                    if (role !== USER_ROLES.VENDER) {

                        if (search) {

                            query.$or = [
                                { userName: { $regex: search, $options: 'i' } },
                                { email: { $regex: search, $options: 'i' } },
                                { phoneNumber: { $regex: search, $options: 'i' } },
                            ]
                        }
                    }

                    if (isSuspend && isSuspend !== "all") {
                        if (isSuspend === "active") {

                            query.isSuspend = false
                        } else {
                            query.isSuspend = true
                        }
                    }


                    if (status && status !== "all") {


                        query.isVerified = status


                    }


                    const skip = (page - 1) * limit;


                    const pipeline: any[] = [
                        { $match: query },
                        { $sort: { createdAt: -1 } },
                        {
                            $lookup: {
                                from: "kycs",          // KYC collection name (check DB: usually 'kycs')
                                localField: "_id",
                                foreignField: "createdBy",
                                as: "kycDetails"
                            }
                        },
                        { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                    ];

                    if (role === USER_ROLES.VENDER) {
                        if (search) {
                            pipeline.push({
                                $match: {
                                    $or: [
                                        { "kycDetails.business_name": { $regex: search, $options: "i" } },
                                        { "kycDetails.shop_name": { $regex: search, $options: "i" } },
                                        { "kycDetails.email": { $regex: search, $options: "i" } },
                                        { "kycDetails.phoneNumber": { $regex: search, $options: "i" } },

                                    ],
                                },
                            });
                        }
                    }

                    const datapipeline: any = [...pipeline,
                    { $skip: skip },
                    { $limit: limit }
                    ];

                    const countpipeline: any = [...pipeline,
                    { $count: "total" }
                    ];

                    const [users, totalCount] = await Promise.all([
                        User.aggregate(datapipeline),
                        User.aggregate(countpipeline)
                    ]);

                    const total = totalCount[0] ? totalCount[0].total : 0;

                    resolve({

                        result: users,
                        total,
                        currentPage: page,
                        totalPages: Math.ceil(total / limit),
                        message: "Users fetched successfully",

                    });

                    console.log("users fetched successfully", users.length);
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




        deleteUserById: async (id: string) => {
            return new Promise(async (resolve, reject) => {
                try {
                    // fetch the existing user first
                    const existingUser = await User.findById(id);

                    if (!existingUser) {
                        throw new Error("User not found");
                    }

                    // compute deleted email and phone based on existing user's data
                    const deletedEmail = `${existingUser.email}/deleted_${Date.now()}_${Math.random().toString(36).substring(2, 15)}@example.com`;
                    const deletedPhone = `${existingUser?.phoneNumber}/${Date.now()}${Math.random().toString(36).substring(2, 15)}`;

                    // update the user by id (use id, not { id })
                    const user = await User.findByIdAndUpdate(
                        id,
                        {
                            $set: {
                                isAccount_deleted: true,
                                email: deletedEmail,
                                phoneNumber: deletedPhone
                            }
                        },
                        { new: true }
                    );

                    // if vendor, update related KYC record as deleted
                    if (existingUser?.role === USER_ROLES.VENDER) {

                        const existingKyc: any = await Kyc.findOne({ createdBy: user?._id })

                        const deletedKycEmail = `${existingKyc.email}/deleted_${Date.now()}_${Math.random().toString(36).substring(2, 15)}@example.com`;
                        const deletedKycPhone = `${existingKyc?.phoneNumber}/${Date.now()}${Math.random().toString(36).substring(2, 15)}`;



                        await Kyc.findOneAndUpdate(
                            { createdBy: id },
                            {
                                $set: {
                                    isAccount_deleted: true,
                                    email: deletedKycEmail,
                                    phoneNumber: deletedKycPhone
                                }
                            },
                            { new: true }
                        );
                    }

                    resolve(user);
                }
                catch (error: any) {

                    reject(error.message);
                }
            });
        },

        deleteAgent: (id: any) => {
            return new Promise(async (resolve, reject) => {

                try {

                    const result = await User.findByIdAndDelete(id)

                    if (!result) {
                        throw new Error("Sales agent not found")
                    }

                    resolve({})

                } catch (error: any) {

                    reject(error.message)
                }
            })
        }



    }




