
import AWS from "aws-sdk"
import path from "path"
import dotenv from 'dotenv';
import { error } from "console";

dotenv.config();



if (!process.env.DO_SPACE_ENDPOINT) {

    throw new Error("no env")
}



const spacesEndpoint = new AWS.Endpoint(process.env.DO_SPACE_ENDPOINT);

const s3 = new AWS.S3({
    endpoint: spacesEndpoint,
    accessKeyId: process.env.DO_SPACE_ACCESS_KEY,
    secretAccessKey: process.env.DO_SPACE_SECRET_KEY,
    region: process.env.DO_SPACE_REGION,
});



export const uploadFile = async (file: any) => {

    return new Promise(async (resolve, reject) => {

        try {

            const ext = path.extname(file.originalname);
            const fileName = `${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;

            const params = {
                Bucket: process.env.DO_SPACE_NAME!,
                Key: fileName,
                Body: file.buffer,
                ACL: "public-read", // For public URL access
                ContentType: file.mimetype
            };

            await s3.putObject(params).promise();

            // return the public URL
            const url = `https://${process.env.DO_SPACE_NAME}.${process.env.DO_SPACE_REGION}.digitaloceanspaces.com/${fileName}`;

            resolve(url);

        } catch (error: any) {

            console.log("err", error.message)
            reject(error.message)

        }

    })

}

export const uploadMultipleFiles = async (files: any[]) => {
    return new Promise(async (resolve, reject) => {
        try {
            const urls = [];

            for (const file of files) {
                const url = await uploadFile(file); // reuse single upload service
                urls.push(url);
            }

            resolve(urls);
        } catch (error: any) {
            console.log("MULTI_UPLOAD_SERVICE_ERROR:", error.message);
            reject(error.message);
        }
    });
};
