
import { Brand } from "../../models/brand"
import fs from "fs";
import unzipper from "unzipper";
import AWS from "aws-sdk"
import path from "path"
import dotenv from 'dotenv';
import mime from "mime-types";
import csvParser from "csv-parser";
import { rejects } from "assert";
import { ImageTem } from "../../models/bulkImageUploding"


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



// helper functions


// Upload all images to DigitalOcean


export const uploadImage = (fileName: any, fileBuffer: any) => {

    return new Promise(async (resolve, reject) => {

        try {

            const ext = path.extname(fileName);
            const contentType = mime.lookup(ext) || "application/octet-stream";

            const params = {
                Bucket: process.env.DO_SPACE_NAME!,
                Key: fileName,
                Body: fileBuffer,
                ACL: "public-read",
                ContentType: contentType,
            };

            await s3.putObject(params).promise();
            const url = `https://${process.env.DO_SPACE_NAME}.${process.env.DO_SPACE_REGION}.digitaloceanspaces.com/${fileName}`;

            resolve(url)

        } catch (error: any) {

            reject(error)
        }
    })
}






export const buikImportService = {


    importImages: (file: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const uploadedImages: any = [];

                // for (const file of files) {

                //     const fileName = `${Date.now()}-${file.originalname.trim()}`;
                //     const fileBuffer = file.buffer

                //     const url = await uploadImage(fileName, fileBuffer)

                //     const data = {
                //         originalName: file.originalname.trim(),
                //         url
                //     }

                //     uploadedImages.push(data)

                // }

                // await ImageTem.insertMany(uploadedImages)


                const directory = await unzipper.Open.buffer(file.buffer);

                for (const file of directory.files) {
                    if (file.type === "Directory") continue;

                    // Only image files allowed
                    if (!file.path.match(/\.(png|jpg|jpeg|webp|gif)$/i)) {
                        continue;
                    }

                    const fileBuffer = await file.buffer();
                    const originalName = file.path.split("/").pop();
                    const fileName = `${Date.now()}-${originalName}`;

                    const url = await uploadImage(fileName, fileBuffer);

                    uploadedImages.push({
                        originalName,
                        url
                    });
                }

                await ImageTem.insertMany(uploadedImages);

                resolve(uploadedImages);

                resolve({})

            } catch (error) {

                reject(error)
            }
        })

    },

    importBrandsData: (file: any) => {

        return new Promise(async (resolve, reject) => {
            try {
                const rows: any[] = [];

                fs.createReadStream(file)
                    .pipe(csvParser())
                    .on("data", (data) => rows.push(data))
                    .on("end", async () => {
                        try {

                            for (const row of rows) {

                                // --- VALIDATION ---

                                if (!row.name) throw new Error("Brand name is required");

                                if (!row.imageUrl || !row.imageUrl2)
                                    throw new Error(`Images missing for brand ${row.name}`);

                                if (isNaN(Number(row.priority)))
                                    throw new Error(`Invalid priority for brand ${row.name}`);

                                if (row.isActive !== "true" && row.isActive !== "false")
                                    throw new Error(`Invalid isActive value for brand ${row.name}`);

                                let img1: any = ""
                                let img2: any = ""

                                if (row?.imageUrl) {
                                    const doc1 = await ImageTem.findOneAndDelete({
                                        originalName: row.imageUrl.trim()
                                    });

                                    if (doc1) img1 = doc1.url;
                                }

                                // --- Find & Delete img2 ---
                                if (row?.imageUrl2) {
                                    const doc2 = await ImageTem.findOneAndDelete({
                                        originalName: row.imageUrl2.trim()
                                    });

                                    if (doc2) img2 = doc2.url;
                                }
                                // save into DB
                                await Brand.create({
                                    name: row.name,
                                    imageUrl: img1,
                                    imageUrl2: img2,
                                    priority: Number(row.priority),
                                    isActive: row.isActive === "true"
                                });
                            }

                            fs.unlinkSync(file);
                            resolve({});

                        } catch (err) {
                            reject(err);
                        }
                    });

            } catch (error) {
                reject(error);
            }
        });

    },

    importBrandsDataWithImages: (filePath: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const zipPath = filePath;
                const extractPath = "./temp_extract/";

                // Ensure temp folder exists
                if (!fs.existsSync(extractPath)) fs.mkdirSync(extractPath);

                // ---- STEP 1: Extract ZIP ----
                await fs
                    .createReadStream(zipPath)
                    .pipe(unzipper.Extract({ path: extractPath }))
                    .promise();


                // ---- STEP 2: Read CSV file ----
                const csvFile = `${extractPath}/brands.csv`;
                if (!fs.existsSync(csvFile)) {

                    throw new Error("brands.csv not found")
                }

                const csvData: any = [];

                await new Promise((resolve) => {
                    fs.createReadStream(csvFile)
                        .pipe(csvParser())
                        .on("data", (row: any) => csvData.push(row))
                        .on("end", resolve);
                });

                // ---- STEP 3: Upload all images to DigitalOcean ----
                const imagesPath = `${extractPath}/images`;
                if (!fs.existsSync(imagesPath)) {

                    throw new Error("/images folder not found")
                }

                const imageFiles = fs.readdirSync(imagesPath);
                const uploadedImages: any = {};

                for (const fileName of imageFiles) {

                    const filePath = `${imagesPath}/${fileName}`;
                    const fileBuffer = fs.readFileSync(filePath);

                    const imageName = `${Date.now()}-${fileName}`

                    const url = await uploadImage(imageName, fileBuffer)

                    uploadedImages[fileName] = url;
                }

                // ---- STEP 4: Insert into database ----

                const errors: any[] = [];
                let rowIndex = 1;

                for (const row of csvData) {

                    rowIndex++;

                    // ---- VALIDATIONS ----
                    if (!row.name || typeof row.name !== "string") {
                        errors.push({ row: rowIndex, error: "Brand name is required" });
                        continue;
                    }

                    if (!row.priority || isNaN(Number(row.priority))) {
                        errors.push({ row: rowIndex, error: "Priority must be a valid number" });
                        continue;
                    }

                    if (!row.imageUrl || !uploadedImages[row.imageUrl]) {
                        errors.push({ row: rowIndex, error: `Image 1 '${row.imageUrl}' not found in uploaded images` });
                        continue;
                    }

                    if (!row.imageUrl2 || !uploadedImages[row.imageUrl2]) {
                        errors.push({ row: rowIndex, error: `Image 2 '${row.imageUrl2}' not found in uploaded images` });
                        continue;
                    }

                    const isActiveValue =
                        String(row.isActive).trim().toLowerCase() === "true";


                    await Brand.create({
                        name: row.name,
                        imageUrl: uploadedImages[row.imageUrl],
                        imageUrl2: uploadedImages[row.imageUrl2],
                        priority: Number(row.priority),
                        isActive: row.isActive === "true",
                    });
                }



            } catch (error: any) {

                reject(error)
            }
        })
    }


} 