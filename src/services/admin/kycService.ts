
import { Kyc } from "../../models/kyc"
import { User } from "../../models/user";
import mongoose, { Schema, model, Document, ObjectId } from 'mongoose';
import { KycDetails } from "../../types/userTypes"
import { VERIFY_STATUS } from "../../utils/constants"
import { emailService } from "../emailService";



export const adminKycService = {


    getAllKyc: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Kyc.aggregate([
                    {
                        $lookup: {
                            from: "users",
                            localField: "createdBy",
                            foreignField: "_id",
                            as: "userDetails"
                        }
                    },
                    {
                        $unwind: "$userDetails"
                    },
                    {
                        $project: { "userDetails.password": 0 }
                    }
                ])

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })

    },


    getUserKycDetails: async (createdBy: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const checkExistKyc = await Kyc.findOne({ createdBy: createdBy })

                if (!checkExistKyc) {

                    throw new Error("You haven't added any KYC details")
                }

                resolve(checkExistKyc)


            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    createKyc: async (data: KycDetails) => {


        return new Promise(async (resolve, reject) => {

            console.log("create kyc")
            try {

                const checkExistKyc = await Kyc.findOne({ createdBy: data.createdBy })

                if (checkExistKyc) {

                    throw new Error("already attached kyc details")
                }



                // chekc this emial already exist


                if (data?.kycDetails?.email) {


                    const emailExist = await Kyc.findOne({ email: data?.kycDetails?.email })

                    if (emailExist) {
                        console.log({ emailExist })

                        throw new Error("This email already exist in KYC")

                    }

                }
                const tradeLicenseNumberExist = await Kyc.findOne({ tradeLicenseNumber: data?.kycDetails?.tradeLicenseNumber })

                if (tradeLicenseNumberExist) {

                    throw new Error("This TradeLicenseNumber already exist in KYC")

                }


                const final = new Kyc({
                    createdBy: data.createdBy,
                    ...data.kycDetails,
                    // kycStatus: "approved"
                })

                const result = await final.save()

                const userDetails = await User.findOneAndUpdate({ _id: data.createdBy }, {

                    $set: {
                        isVerified: 'pending'
                    }
                },
                    { new: true }
                )

                // sent notification email to user about kyc approved

                console.log("kyc created set email")

                await emailService.sendNotificationEmail({
                    to: userDetails?.email,
                    subject: "Welcome to Etarath – Your Account KYC Has Been Successfully Created",
                    html: `<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <title>Welcome to Etarath</title>
</head>

<body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
        <tr>
            <td align="center">

                <table width="600" cellpadding="0" cellspacing="0"
                    style="background:#ffffff; border-radius:8px; overflow:hidden;">

                    <!-- Header -->
                    <tr>
                        <td style="background:#FF600F; padding:20px; text-align:center;">
                            <h2 style="margin:0; color:#000000; font-size:22px;">Welcome to Etarath</h2>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td style="padding:25px 30px; color:#333333; font-size:15px; line-height:1.6;">

                            <p>Dear <strong>${userDetails?.userName}</strong>,</p>

                            <p>
                                We are pleased to inform you that your <strong>Etarath</strong> account kyc has been
                                successfully
                                created by our admin team.
                            </p>

                            <p>
                                You can now log in to your dashboard and start exploring our B2B tyre trading platform.
                            </p>

                            <h3 style="font-size:16px; margin-top:20px;">Your Login Details:</h3>

                           
                            <p><strong>Registered phoneNumber:</strong> ${userDetails?.phoneNumber}</p>
                            

                            <p style="margin-top:20px;">
                                If you have any questions or need assistance, feel free to contact our support team.
                            </p>

                            <p>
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

            </td>
        </tr>
    </table>

</body>

</html>`
                })

                resolve(result);

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    updateKyc: async (data: KycDetails) => {

        return new Promise(async (resolve, reject) => {

            try {
                const checkExistKyc = await Kyc.findOne({ createdBy: data.createdBy })

                if (!checkExistKyc) {

                    throw new Error("can't find any KYC details")
                }

                const userId: any = data?.createdBy

                const result = await Kyc.findOneAndUpdate(
                    { createdBy: new mongoose.Types.ObjectId(userId) },
                    { ...data?.kycDetails },
                    {
                        new: true,
                        upsert: true,

                    },

                )



                resolve(result)


            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    kycVerification: async (data: { id: ObjectId, status: string }) => {

        return new Promise(async (resolve, reject) => {

            try {

                const userDetails = await User.findOne({ _id: data.id })
                let status = ""
                let message1 = ""
                let message2 = ""

                if (!userDetails) {

                    throw new Error("User not found")
                }

                const result = await Kyc.findOneAndUpdate({ createdBy: data.id }, {

                    $set: {
                        kycStatus: data.status
                    },

                },
                    { new: true }
                )

                // when admin kyc status change update user active filed
                if (data.status === VERIFY_STATUS.APPROVED) {

                    await User.findOneAndUpdate({ _id: result?.createdBy }, {

                        $set: {
                            isVerified: VERIFY_STATUS.APPROVED
                        }
                    },
                        { new: true }
                    )
                    status = VERIFY_STATUS.APPROVED
                    message1 = `Great news! Your KYC verification has been successfully approved.`
                    message2 = `You can now access all features of the Etarath B2B  Platform, including placing orders, managing inventory, and more.
`
                } else if (data.status === VERIFY_STATUS.PENDING) {

                    await User.findOneAndUpdate({ _id: result?.createdBy }, {

                        $set: {
                            isVerified: VERIFY_STATUS.PENDING

                        }
                    },
                        { new: true }
                    )
                    status = VERIFY_STATUS.PENDING
                    message1 = `Your KYC verification process has been pending.
 Our team is reviewing your submitted documents.`
                    message2 = `We will notify you once the verification is complete.
`

                } else {
                    await User.findOneAndUpdate({ _id: result?.createdBy }, {

                        $set: {
                            isVerified: VERIFY_STATUS.REJECTED

                        }
                    },
                        { new: true }
                    )
                    status = VERIFY_STATUS.REJECTED
                    message1 = `We regret to inform you that your KYC verification has been rejected due to one or more issues with the submitted documents.
`

                }

                await emailService.sendNotificationEmail({
                    to: userDetails?.email,
                    subject: "Etarath - KYC Verification Status Updated",
                    html: `<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <title>Welcome to Etarath</title>
</head>

<body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
        <tr>
            <td align="center">

                <table width="600" cellpadding="0" cellspacing="0"
                    style="background:#ffffff; border-radius:8px; overflow:hidden;">

                    <!-- Header -->
                    <tr>
                        <td style="background:#FF600F; padding:20px; text-align:center;">
                            <h2 style="margin:0; color:#000000; font-size:22px;">Welcome to Etarath</h2>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td style="padding:25px 30px; color:#333333; font-size:15px; line-height:1.6;">

                            <p>Dear <strong>${userDetails?.userName}</strong>,</p>

                            <p>
                                ${message1}
                            </p>

                          <p style="margin-top:20px;">
                             ${message2}
                            </p>

                            <p>
                                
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

            </td>
        </tr>
    </table>

</body>

</html>`
                })

                resolve({
                    data: result,
                    message: `${data.status} this kyc `
                })


            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    deleteKyc: async (userId: ObjectId) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Kyc.findOneAndUpdate({ createdBy: userId },
                    {
                        $set: {
                            isAccount_deleted: true,
                            email: `deleted_${Date.now()}_${Math.random().toString(36).substring(2, 15)}@example.com`,
                            phoneNumber: `0000000000${Date.now()}${Math.random().toString(36).substring(2, 15)}`
                        }
                    },
                    { new: true }
                )

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }

        })
    }


}