
import nodemailer from "nodemailer"
import dotenv from 'dotenv';

dotenv.config();


// const transporter = nodemailer.createTransport({
//   host: "smtp.gmail.com",
//   port: 587,
//   secure: false,
//   auth: {
//     user: process.env.EMAIL,          // Info@etarath.ai
//     pass: process.env.EMAIL_PASSWORD, // can be kept or removed
//   },
//   connectionTimeout: 30000,
//   greetingTimeout: 30000,
//   socketTimeout: 30000,
// });



const transporter = nodemailer.createTransport({
  host: "smtp-relay.gmail.com",
  port: 587,
  secure: false,
  requireTLS: true,
  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 30000,
});


export const emailService = {


  sendOtpEmail: async ({ to, subject, otp }: { to: string, subject: string, otp: string }) => {


    return new Promise(async (resolve, reject) => {

      try {

        const mailOptions = {
          from: `"Etarath" <${process.env.EMAIL}>`,
          to: to,
          subject: subject,
          // text: text,
          html: `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
    <h2 style="color: #1a73e8; text-align: center; margin-bottom: 20px;">Password Reset Verification</h2>
    <p style="font-size: 15px; line-height: 1.6;">
      Hello, 
      <br /><br />
      We received a request to reset your account password. Please use the following one-time password (OTP) to complete the process:
    </p>

    <div style="text-align: center; margin: 25px 0;">
      <span style="display: inline-block; font-size: 22px; font-weight: bold; letter-spacing: 2px; color: #0f9d58; background: #e9f7ef; padding: 12px 25px; border-radius: 6px;">
        ${otp}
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
  </div>
`

        };


        const info = await transporter.sendMail(mailOptions);
        console.log("✅ Email sent successfully!");
        console.log("📨 Message ID:", info.messageId);

        resolve({})

      } catch (error: any) {

        console.log("email error", error)

        reject(error.message)
      }
    })






  },


  sendNotificationEmail: ({ to, subject, html }: { to: any, subject: any, html: any }) => {

    return new Promise(async (resolve, reject) => {

      console.log("send email")
      // try {

      //   const mailOptions = {
      //     from: `"Etarath" <${process.env.EMAIL}>`,
      //     to: to,
      //     subject: subject,
      //     html: html
      //   };
      //   const info = await transporter.sendMail(mailOptions);
      //   console.log("✅ Email sent successfully!");
      //   console.log("📨 Message ID:", info.messageId);
      //   resolve(info);
      // } catch (error: any) {

      //   console.log("email error", error)
      //   reject(error);
      // }

      resolve({})
    });
  },

}



// export const sendEmail = async ({ to, subject, otp }: { to: string, subject: string, otp: string }) => {


//   return new Promise(async (resolve, reject) => {

//     try {

//       // 1. Create a transporter
//       const transporter = nodemailer.createTransport({
//         service: "gmail",
//         auth: {
//           user: process.env.EMAIL,
//           pass: process.env.EMAIL_PASSWORD,
//         },
//       });


//       const mailOptions = {
//         from: `"Etarath" <${process.env.EMAIL}>`,
//         to: to,
//         subject: subject,
//         // text: text,
//         html: `
//   <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
//     <h2 style="color: #1a73e8; text-align: center; margin-bottom: 20px;">Password Reset Verification</h2>
//     <p style="font-size: 15px; line-height: 1.6;">
//       Hello, 
//       <br /><br />
//       We received a request to reset your account password. Please use the following one-time password (OTP) to complete the process:
//     </p>

//     <div style="text-align: center; margin: 25px 0;">
//       <span style="display: inline-block; font-size: 22px; font-weight: bold; letter-spacing: 2px; color: #0f9d58; background: #e9f7ef; padding: 12px 25px; border-radius: 6px;">
//         ${otp}
//       </span>
//     </div>

//     <p style="font-size: 15px; line-height: 1.6;">
//       This OTP will expire in <strong>10 minutes</strong>. 
//       If you did not request a password reset, please ignore this email — your account will remain secure.
//     </p>

//     <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

//     <p style="font-size: 13px; color: #555; text-align: center;">
//       Thank you,<br />
//       <strong>The Support Team</strong><br />
//       <span style="color: #1a73e8;">Etarath</span>
//     </p>
//   </div>
// `

//       };


//       const info = await transporter.sendMail(mailOptions);
//       console.log("✅ Email sent successfully!");
//       console.log("📨 Message ID:", info.messageId);

//       resolve({})

//     } catch (error: any) {

//       reject(error.message)
//     }
//   })






// }