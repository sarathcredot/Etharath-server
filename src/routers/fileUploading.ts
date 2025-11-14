


import multer from "multer";
import express from "express";
import path from "path";
import fs from "fs";
import multerS3 from "multer-s3";
import { S3Client } from "@aws-sdk/client-s3";
import { handleResponse } from "../utils/responseHandler"
import { Request, Response } from "express"
import dotenv from "dotenv";
dotenv.config();


const router = express.Router();



const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(process.cwd(), "media"); // folder path

        // Check if folder exists, if not create it
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix =
            Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

// Upload route
router.post("/", upload.single("file"), (req, res) => {
    if (!req.file) {
        return handleResponse.handleError(res, "", "no file uploaded", 400);
    }

    // Full path (useful if frontend needs full URL)
    const filePath = `/media/${req.file.filename}`;

    return handleResponse.handleSuccess(res, filePath, "file uploaded successfully", 200);
});


router.post("/multiple", upload.array("files", 10), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return handleResponse.handleError(res, "", "No files uploaded", 400);
    }

    // Full paths array
    const filePaths = (req.files as Express.Multer.File[]).map((file) => `/media/${file.filename}`);

    return handleResponse.handleSuccess(res, filePaths, "Files uploaded successfully", 200);
});



// for DigitalOcean Spaces


// if (!process.env.DO_SPACE_ENDPOINT) {
//     throw new Error("DO_SPACE_ENDPOINT environment variable is not defined");
// }

// if (!process.env.DO_SPACE_NAME) {
//     throw new Error("DO_SPACE_NAME environment variable is not defined");
// }


// const bucketName = process.env.DO_SPACE_NAME!;

// const s3 = new S3Client({
//     endpoint: process.env.DO_SPACE_ENDPOINT, // must include https://
//     region: process.env.DO_SPACE_REGION,
//     credentials: {
//         accessKeyId: process.env.DO_SPACE_ACCESS_KEY!,
//         secretAccessKey: process.env.DO_SPACE_SECRET_KEY!,
//     },
//     forcePathStyle: false,
// });


// const upload = multer({
//     storage: multerS3({
//         s3,
//         bucket: bucketName,
//         acl: "public-read",
//         contentType: multerS3.AUTO_CONTENT_TYPE, // fixes MIME type issues
//         key: (req, file, cb) => {
//             const fileName =
//                 Date.now() +
//                 "-" +
//                 Math.round(Math.random() * 1e9) +
//                 "-" +
//                 file.originalname;

//             cb(null, `sandbox/${fileName}`); // path inside space
//         },
//     }),
// });



// // Single file upload
// router.post("/", upload.single("file"), (req: any, res) => {


//     if (!req.file) {
//         return handleResponse.handleError(res, "", "No file uploaded", 400);
//     }

//     const fileUrl = req?.file?.location; // full DigitalOcean Spaces URL

//     return handleResponse.handleSuccess(res, fileUrl, "File uploaded successfully", 200);
// });

// // Multiple file upload
// router.post("/multiple", upload.array("files", 10), (req: any, res) => {
//     if (!req.files || req.files.length === 0) {
//         return handleResponse.handleError(res, "", "No files uploaded", 400);
//     }

//     const fileUrls = req.files.map((file: any) => file.location);

//     return handleResponse.handleSuccess(res, fileUrls, "Files uploaded successfully", 200);
// });

export default router;




