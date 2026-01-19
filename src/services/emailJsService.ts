


import emailjs from "@emailjs/nodejs";
import dotenv from "dotenv";

dotenv.config();



export const sentEmail = ({ subject, to, html }: any) => {
    return new Promise(async (resolve, reject) => {
        try {
            const response = await emailjs.send(
                process.env.EMAILJS_SERVICE_ID as string,
                process.env.EMAILJS_TEMPLATE_ID as string,
                {
                    to_email: to,
                    subject: subject,
                    html_message: html
                },
                {
                    publicKey: process.env.EMAILJS_PUBLIC_KEY as string,
                    privateKey: process.env.EMAILJS_PRIVATE_KEY as string
                }
            );

            resolve(response);
        } catch (error: any) {
            console.error("EmailJS error:", error);
            resolve({})
            // reject(error?.text || error?.message || error);
        }
    });
};

