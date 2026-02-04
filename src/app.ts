import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { handleResponse } from "./utils/responseHandler"
import path from 'path';


import adminRout from "./routers/admin"
import authRout from "./routers/auth"
import kycRout from "./routers/kyc"
import userRouter from "./routers/user"
import vendorRout from "./routers/vender"
import retailerRoute from "./routers/retailer"
import salesAgent from "./routers/salesAgent"
import fileUploadRouter from "./routers/fileuploadDO"
import commonRouetr from "./routers/common"
import { emailService } from "./services/emailService"
import { sentEmail } from "./services/emailJsService"


// cron job 

import "./cron/salesAgentTargetCron";
import axios from 'axios';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// test route
app.get('/test', (req, res) => {
  console.log("hii")
  handleResponse.handleSuccess(res, "", "server running", 200)
});


app.get('/sms', async (req, res) => {

  try {

    await axios.post('https://nexus.eandenterprise.com/api/v1/sms/send', {
      "msg": "Welcome Etarath",
      "recipient": "+971551721265",
      "sender": "AD-Vieomi",
      "category": "Promotional",
      "clientTxnId": "a18fa613-8002-4bc6-937e-2da5588dec24",
      "drCallback": "https://etarath.ai/"
    },)


    handleResponse.handleSuccess(res, "", "sms sent successfully", 200)

  } catch (error: any) {

    console.log("sms error", error)

    handleResponse.handleError(res, "", error.message, 500)
  }
});




// media route

app.use(
  "/media",
  express.static(path.join(__dirname, "../media"), {
    maxAge: "1d",
    etag: true,
    lastModified: true,
  })
);


app.get("/email", async (req, res) => {

  try {

    console.log("sent email")
    await emailService.sendOtpEmail({
      to: "sarathsarath93366@gmail.com",
      otp: "12345",
      subject: "test otp"
    })

    res.json({ msg: "email send ok" })

  } catch (error: any) {

    res.json({ msg: "email error", error: error })
  }
})


app.get("/emailjs", async (req, res) => {

  try {

    console.log("sent email")

    await sentEmail({
      to: "sarathsarath93366@gmail.com",
      subject: "Your OTP",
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
                ${12345}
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

    res.json({ msg: "email send ok" })

  } catch (error: any) {

    res.json({ msg: "email error", error: error })
  }
})




// auth and common routers
app.use("/api/auth", authRout)
app.use("/api/kyc", kycRout)
app.use("/api/user", userRouter)
app.use("/api/upload", fileUploadRouter)
app.use("/api/common", commonRouetr)




// admin routers
app.use("/api/admin", adminRout)

// vender routers
app.use("/api/vendor", vendorRout)

// sales agent routers
app.use("/api/salesAgent", salesAgent)

// retailer routers
app.use("/api/retailer", retailerRoute)








export default app;

