

import multer from "multer";
import express from "express";
import path from "path";
import fs from "fs";
import { handleResponse } from "../utils/responseHandler"
import { Request, Response } from "express"
import { uploadFile, uploadMultipleFiles } from "../services/fileUploadService"

const router = express.Router();

const storage = multer.memoryStorage();
const imageUpload = multer({ storage });



// Single file upload
router.post("/", imageUpload.single("file"), async (req: any, res) => {


    if (!req.file) {
        return handleResponse.handleError(res, "", "No file uploaded", 400);
    }

    const fileUrl = await uploadFile(req.file)
    console.log("file url ", fileUrl)

    return handleResponse.handleSuccess(res, fileUrl, "File uploaded successfully", 200);
});


// Multiple file upload
router.post("/multiple", imageUpload.array("files", 10), async (req: any, res) => {
    try {
        console.log('in', req.files);
        if (!req.files || req.files.length === 0) {
            return handleResponse.handleError(res, "", "No files uploaded", 400);
        }
        const uploadedUrls = await uploadMultipleFiles(req.files);

        return handleResponse.handleSuccess(
            res,
            uploadedUrls,
            "Files uploaded successfully",
            200
        );
    } catch (error) {
        console.log("MULTI_UPLOAD_ERROR:", error);
        return handleResponse.handleError(res, error, "Something went wrong", 500);
    }
});





export default router