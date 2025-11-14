

import multer from "multer";
import express from "express";
import path from "path";
import fs from "fs";
import { handleResponse } from "../utils/responseHandler"
import { Request, Response } from "express"
import { uploadFile } from "../services/fileUploadService"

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





export default router