import { LoginDataType, UserReqType } from "../../types/userTypes"
import { User } from "../../models/user"
import { Otp } from "../../models/otp"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { genarateOtp } from "../../utils/otp"
import { VERIFY_STATUS, USER_ROLES } from "../../utils/constants"
import { emailService } from "../../services/emailService"
import { text } from "stream/consumers"
import { VendorEmployee } from "../../models/vendorEmployee"
import { Kyc } from "../../models/kyc"
import { error } from "console"
import { sentEmail } from "../emailJsService"



export const authService = {


    register: (data: UserReqType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const existUser: any = await User.findOne({
                    $or: [
                        { email: data.email },
                        { phoneNumber: data.phoneNumber }
                    ]
                });

                if (data.role === USER_ROLES.ADMIN || data.role === USER_ROLES.SALES_EXECUTIVE) {

                    throw new Error("please select valid type for user")
                }

                if (existUser) {
                    throw new Error("User already exists with this email or phone number");
                }



                const saveData = {
                    ...data,
                    isVerified: VERIFY_STATUS.PENDING
                };

                const finalUser = new User(saveData)
                const result = await finalUser.save()

                const otp = genarateOtp()
                const expiresAt = new Date();
                expiresAt.setMinutes(expiresAt.getMinutes() + 10);

                const final = new Otp({ otp: otp, userId: result._id, expiresAt: expiresAt })
                await final.save()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    login: (data: LoginDataType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const query = {
                    $or: [
                        { email: data.emailOrPhoneNumber },
                        { phoneNumber: data.emailOrPhoneNumber }
                    ]
                };

                if (!data.role) {

                    throw new Error("Role is required")
                }


                let userExit: any = ""


                if (data.role === USER_ROLES.VENDER || data.role === USER_ROLES.VENDOR_EMPLOYEE) {

                    const user = await Kyc.findOne(query)
                    const vendorEmployee = await VendorEmployee.findOne(query);
                    userExit = user || vendorEmployee;


                } else {

                    userExit = await User.findOne(query)
                }


                if (!userExit) {

                    throw new Error("User not found with this email or phone number")

                }

                if (userExit.isSuspend) {

                    throw new Error("Your account is suspended, please contact support")
                }

                // if (userExit.type === "admin") {

                //     resolve(userExit)

                // } else {

                //     const otp = genarateOtp()
                //     const expiresAt = new Date();
                //     expiresAt.setMinutes(expiresAt.getMinutes() + 10);

                //     const final = new Otp({ otp: otp, userId: userExit._id, expiresAt: expiresAt })
                //     await final.save()

                //     // sent otp in user mobile number

                //     resolve(userExit)

                // }

                if (userExit.role === "admin") {

                    if (!data.password) {

                        throw new Error("Password is required for admin login")
                    }


                    if (userExit.password) {

                        const isPasswordMatch = await bcrypt.compare(data.password, userExit.password);

                        if (!isPasswordMatch) {
                            throw new Error("Invalid password")
                        }

                        if (userExit.isSuspend) {

                            throw new Error("Your account is suspended, please contact support")

                        }

                        if (!process.env.JWT_SECRET) {
                            throw new Error("JWT_SECRET is not defined in environment variables");
                        }
                        const token = jwt.sign(
                            {
                                userId: userExit._id,
                                userName: userExit.userName,
                                email: userExit.email,
                                role: userExit.role,

                            },
                            process.env.JWT_SECRET as string,
                            { expiresIn: '7d' }
                        )

                        resolve({

                            data: userExit,
                            token: token,
                            message: "Login successful"
                        })
                        return;



                    }

                } else {


                    if (userExit.isSuspend) {

                        throw new Error("Your account is suspended, please contact support")
                    }

                    // set otp

                    //  clear this user exist otp detail before generating new otp
                    await Otp.deleteOne({ userId: userExit._id })

                    const otp = genarateOtp()
                    const expiresAt = new Date();
                    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

                    const final = new Otp({ otp: otp, userId: userExit._id, expiresAt: expiresAt })
                    await final.save()

                    // sent otp in user mobile number

                    resolve(

                        {
                            data: userExit,
                            message: "OTP sent to your registered mobile number"
                        }
                    )
                    return;



                }

            } catch (error: any) {

                reject(error.message)
            }
        })
    },



    verifyOtp: (data: { emailOrPhoneNumber: string, otp: string, register?: boolean }) => {

        return new Promise(async (resolve, reject) => {

            console.log("otp verification ")

            try {

                const query = {
                    $or: [
                        { email: data.emailOrPhoneNumber },
                        { phoneNumber: data.emailOrPhoneNumber }
                    ]
                };

                // Check User model
                const vendor = await Kyc.findOne(query);
                const user = await User.findOne(query);

                // Check VendorEmployee model
                const vendorEmployee = await VendorEmployee.findOne(query);


                const userExit: any = vendor || user || vendorEmployee;



                if (!userExit) {

                    throw new Error("User not found")

                }
                if (!data.register) {


                    const checkOtpRequested = await Otp.findOne({ userId: userExit._id })
                    if (!checkOtpRequested) {

                        throw new Error("No OTP request found")
                    }

                    if (new Date() > checkOtpRequested.expiresAt) {
                        throw new Error('OTP has expired');
                    }

                    if (checkOtpRequested.otp !== data.otp) {
                        throw new Error('Invalid OTP');
                    }

                    if (!process.env.JWT_SECRET) {
                        throw new Error("JWT_SECRET is not defined in environment variables");
                    }

                    await Otp.findByIdAndDelete({ _id: checkOtpRequested._id })
                }

                console.log("_id", userExit._id,)


                const token = jwt.sign(
                    {
                        userId: userExit._id,
                        userName: userExit.userName,
                        email: userExit.email,
                        role: userExit.role,
                        accType: userExit?.accType || "",
                        access: userExit?.access || []
                    },
                    process.env.JWT_SECRET as string,
                    { expiresIn: '7d' }
                )
                console.log("otp verified successfully ")
                resolve({

                    userData: userExit,
                    token: token
                })



            } catch (error: any) {

                console.log("error in otp verification ", error)

                reject(error.message)
            }


        })


    },




    forgetPassword: (emailOrPhoneNumber: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const userExit = await User.findOne({
                    $or: [
                        { email: emailOrPhoneNumber },
                        { phoneNumber: emailOrPhoneNumber }
                    ]
                })
                if (!userExit) {

                    throw new Error("User not found with this email or phone number")

                }

                // set otp

                //  clear this user exist otp detail before generating new otp

                await Otp.deleteOne({ userId: userExit._id })

                const otp = genarateOtp()
                const expiresAt = new Date();
                expiresAt.setMinutes(expiresAt.getMinutes() + 10);

                const final = new Otp({ otp: otp, userId: userExit._id, expiresAt: expiresAt })
                const otpData = await final.save()

                // send otp in email
                console.log("sending otp email for forget password ", userExit)
                
                await sentEmail({
                    to: userExit.email,
                    subject: "Etarath - Password Reset OTP ",
                    html: `<div
                        style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
                        <h2 style="color: black; text-align: center; margin-bottom: 20px;">Password Reset Verification</h2>
                        <p style="font-size: 15px; line-height: 1.6;">
                            Hello,
                            <br /><br />
                            We received a request to reset your account password. Please use the following one-time password (OTP) to
                            complete the process:
                        </p>
                
                        <div style="text-align: center; margin: 25px 0;">
                            <span
                                style="display: inline-block; font-size: 22px; font-weight: bold; letter-spacing: 2px; color: black; background: #FE5000; padding: 12px 25px; border-radius: 6px;">
                                ${otpData.otp}
                            </span>
                        </div>
                
                        <p style="font-size: 15px; line-height: 1.6;">
                            This OTP will expire in <strong>10 minutes</strong>.
                            If you did not request a password reset, please ignore this email — your account will remain secure.
                        </p>
                
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />
                
                        <p style="font-size: 13px; color: #555; text-align: center;">
                            Thank you,<br />
                            <strong>The Support Team</strong><br />
                            <span style="color: #1a73e8;">Etarath</span>
                        </p>
                    </div>`
                });

                resolve("OTP sent to your registered mobile number")

            } catch (error: any) {
                console.log("error in forget password service ", error)
                reject(error.message)
            }
        })
    },


    otpVerifyForResetPassword: (data: { emailOrPhoneNumber: string, otp: string }) => {

        return new Promise(async (resolve, reject) => {


            try {

                const userExit = await User.findOne({
                    $or: [
                        { email: data.emailOrPhoneNumber },
                        { phoneNumber: data.emailOrPhoneNumber }
                    ]
                })


                if (!userExit) {

                    throw new Error("User not found")

                }

                const checkOtpRequested = await Otp.findOne({ userId: userExit._id })
                if (!checkOtpRequested) {

                    throw new Error("No OTP request found")
                }

                if (new Date() > checkOtpRequested.expiresAt) {
                    throw new Error('OTP has expired');
                }

                if (checkOtpRequested.otp !== data.otp) {
                    throw new Error('Invalid OTP');
                }

                if (!process.env.JWT_SECRET) {
                    throw new Error("JWT_SECRET is not defined in environment variables");
                }

                await Otp.findByIdAndDelete({ _id: checkOtpRequested._id })


                resolve({})

            } catch (error: any) {

                reject(error.message)
            }


        })


    },


    resetPassword: (data: { emailOrPhoneNumber: string, newPassword: string }) => {

        return new Promise(async (resolve, reject) => {

            try {

                const userExit = await User.findOne({
                    $or: [
                        { email: data.emailOrPhoneNumber },
                        { phoneNumber: data.emailOrPhoneNumber }
                    ]
                })
                if (!userExit) {

                    throw new Error("User not found with this email or phone number")

                }

                const hashedPassword = await bcrypt.hash(data.newPassword, 10);

                await User.findByIdAndUpdate({ _id: userExit._id }, { password: hashedPassword })

                resolve("Password reset successfully")

            } catch (error: any) {

                reject(error.message)
            }
        })
    },
    
    requestRegisterOtp: (emailOrPhoneNumber: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const [userExist, kycExist] = await Promise.all([
                    User.findOne({
                        $or: [
                            { email: emailOrPhoneNumber },
                            { phoneNumber: emailOrPhoneNumber }
                        ]
                    }),
                    Kyc.findOne({
                        $or: [
                            { email: emailOrPhoneNumber },
                            { phoneNumber: emailOrPhoneNumber }
                        ]
                    })
                ]);

                if (userExist || kycExist) {
                    throw new Error("User found with this credentials");
                }

                await Otp.deleteOne({ emailOrPhoneNumber: emailOrPhoneNumber })
                const otp = genarateOtp()
                const expiresAt = new Date();
                expiresAt.setMinutes(expiresAt.getMinutes() + 10);

                const final = new Otp({ otp: otp, emailOrPhoneNumber: emailOrPhoneNumber, expiresAt: expiresAt })
                await final.save()


                resolve("OTP generated successfully")

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


}

