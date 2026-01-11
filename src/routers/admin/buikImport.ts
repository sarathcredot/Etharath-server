

import express from "express"
const router = express.Router()
import { buikImportController } from "../../controllers/admin/buikImportController"
import multer from "multer";
import fs from "fs";





if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // folder to save ZIP
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });
// const uploadImg = multer({ storage: multer.memoryStorage() });

const uploadZip = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        if (
            file.mimetype !== "application/zip" &&
            file.mimetype !== "application/x-zip-compressed"
        ) {
            // reject the file without passing an Error object as the first arg
            return cb(null, false);
        }
        cb(null, true);
    }
});


router.post("/import/images", uploadZip.single("zipFile"), buikImportController.importImages)

router.post("/import/brands", upload.single("file"), buikImportController.importBrandsData)

router.post("/import/attributes", upload.single("file"), buikImportController.importAttributes)

router.post("/import/products", upload.single("file"), buikImportController.ImportProducts)

router.get("/export/users", buikImportController.exportUserData)







export default router