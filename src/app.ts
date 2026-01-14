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
import { sendEmail, verifyMailer } from "./services/newMail"

// cron job 

import "./cron/salesAgentTargetCron";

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



// mail new setup 

verifyMailer()
  .then(() => console.log("Mailer verified ✅"))
  .catch((err) => {
    console.error("Mailer verify failed ❌", err.message);
    process.exit(1);
  });

app.post("/email/test", async (req, res) => {
  try {
    const result = await sendEmail({
      to: "sarathsarath93366@gmail.com",
      subject: "Test email",
      text: "Hello from production Nodemailer!",
      html: "<p>Hello from <b>production Nodemailer</b>!</p>",
    });

    res.json({ ok: true, result });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});




export default app;

