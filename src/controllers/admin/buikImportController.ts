


import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { buikImportService } from "../../services/admin/bulkImportService"




export const buikImportController = {


    importImages: async (req: any, res: Response) => {

        try {

            if (!req.file) {
                throw new Error("ZIP file is required");
            }

            const file = req.file;

            // 2. Validate extension (.zip)
            if (!file.originalname.toLowerCase().endsWith(".zip")) {
                throw new Error("Only ZIP files are allowed");
            }

            // 3. Validate MIME types
            const validMimes = [
                "application/zip",
                "application/x-zip-compressed",
                "multipart/x-zip"
            ];

            if (!validMimes.includes(file.mimetype)) {
                throw new Error("Invalid ZIP file format");
            }

            const result = await buikImportService.importImages(req.file)

            handleResponse.handleSuccess(res, result, "Images uploaded successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    importBrandsData: async (req: any, res: Response) => {

        try {

            if (!req.file) {
                throw new Error("file required")
            }

            const result = await buikImportService.importBrandsData(req.file.path)

            handleResponse.handleSuccess(res, result, "Brands Created uccessfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);


        }

    },

    importAttributes: async (req: any, res: Response) => {

        try {

            if (!req.file) {
                throw new Error("file required")
            }

            const result = await buikImportService.importAttributes(req.file.path)

            handleResponse.handleSuccess(res, result, "Attributes Created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);


        }

    },


    ImportProducts: async (req: any, res: Response) => {

        try {

            if (!req.file) {
                throw new Error("file required")
            }

            const result = await buikImportService.ImportProducts(req.file.path)

            handleResponse.handleSuccess(res, result, "Products Created successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);


        }

    },

    exportUserData: async (req: any, res: Response) => {

        try {


            const { role } = req.query

            const result: any = await buikImportService.streamUserData(role,res)

            // res.setHeader("Content-Type", "text/csv; charset=utf-8");
            // res.setHeader("Content-Disposition", `attachment; filename="${result.fileName}"`);

            // return res.status(200).send(result.csv);
            // handleResponse.handleSuccess(res, result.csv, " User data exported  successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }
    }



} 