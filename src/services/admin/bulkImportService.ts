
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
import { Attributes } from "../../models/attribute"
import { Product } from "../../models/product";
import { any } from "zod";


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

                                if (!row.imageUrl)
                                    throw new Error(`Images missing for brand ${row.name}`);

                                if (isNaN(Number(row.priority)))
                                    throw new Error(`Invalid priority for brand ${row.name}`);

                                // if (row.isActive !== "true" && row.isActive !== "false")
                                //     throw new Error(`Invalid isActive value for brand ${row.name}`);

                                let img1: any = ""
                                // let img2: any = ""

                                if (row?.imageUrl) {
                                    const doc1 = await ImageTem.findOneAndDelete({
                                        originalName: row.imageUrl.trim()
                                    });

                                    if (doc1) img1 = doc1.url;
                                }

                                // --- Find & Delete img2 ---
                                // if (row?.imageUrl2) {
                                //     const doc2 = await ImageTem.findOneAndDelete({
                                //         originalName: row.imageUrl2.trim()
                                //     });

                                //     if (doc2) img2 = doc2.url;
                                // }
                                // save into DB
                                await Brand.create({
                                    name: row.name,
                                    imageUrl: img1,
                                    // imageUrl2: img2,
                                    priority: Number(row.priority),
                                    // isActive: row.isActive === "true"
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
    },

    importAttributes: (filePath: string) => {
        return new Promise(async (resolve, reject) => {

            try {
                const rows: any[] = [];

                fs.createReadStream(filePath)
                    .pipe(csvParser())
                    .on("data", (row) => rows.push(row))
                    .on("end", async () => {
                        // Prepare arrays
                        const originArr: any[] = [];
                        const yomArr: any[] = [];

                        for (const r of rows) {

                            // Validate data
                            if (!r.origin_value || !r.year_value) {
                                console.log("Skipping row: missing required fields", r);
                                continue;
                            }

                            // Push origin
                            originArr.push({
                                value: r.origin_value.trim(),
                                // status: r.origin_status === "true",
                                priority: Number(r.origin_priority) || 0
                            });

                            // Push yearOfManufacturer
                            yomArr.push({
                                value: r.year_value.trim(),
                                // status: r.yom_status === "true",
                                priority: Number(r.year_priority) || 0
                            });
                        }



                        // Insert attributes with DE-DUPLICATION
                        const updateData: any = {};

                        if (originArr.length > 0) {
                            updateData.origin = {
                                $each: originArr
                            };
                        }

                        if (yomArr.length > 0) {
                            updateData.yearOfManufacturer = {
                                $each: yomArr
                            };
                        }

                        // Use addToSet to avoid duplicates
                        const result = await Attributes.updateOne(
                            {},
                            {
                                $addToSet: updateData
                            },
                            { upsert: true }
                        );

                        // // Save into DB (single document)
                        // await Attributes.create({
                        //     origin: originArr,
                        //     yearOfManufacturer: yomArr
                        // });

                        // Delete file
                        fs.unlinkSync(filePath);

                        resolve({
                            insertedOrigin: originArr.length,
                            insertedYOM: yomArr.length
                        });
                    });

            } catch (error) {
                reject(error);
            }
        });
    },

    ImportProducts: (csvPath: string) => {
        return new Promise(async (resolve, reject) => {

            const results: any[] = [];

            try {
                // STEP 1: Read CSV
                fs.createReadStream(csvPath)
                    .pipe(csvParser())
                    .on("data", (row) => results.push(row))
                    .on("end", async () => {

                        for (const row of results) {

                            // ----------- VALIDATION ----------
                            if (!row.productName) continue;
                            if (!row.brand) continue;
                            if (!row.origin) continue;
                            if (!row.yearOfManufacturer) continue;

                            // --------- FIND BRAND ----------
                            const brand = await Brand.findOne({ name: row.brand.trim() });
                            if (!brand) continue;

                            // -------- FIND ORIGIN ----------
                            const origin: any = await Attributes.findOne({
                                "origin.value": row.origin.trim()
                            });

                            if (!origin) continue;

                            const originId = origin.origin.find(
                                (o: any) => o.value === row.origin.trim()
                            )._id;

                            // -------- FIND YEAR OF MANUFACTURER ----------
                            const yom: any = await Attributes.findOne({
                                "yearOfManufacturer.value": row.yearOfManufacturer.trim()
                            });

                            if (!yom) continue;

                            const yomId = yom.yearOfManufacturer.find(
                                (y: any) => y.value === row.yearOfManufacturer.trim()
                            )._id;

                            // -------- FIND IMAGES ----------
                            const images: string[] = [];

                            for (let key of ["image1", "image2", "image3", "image4"]) {
                                if (row[key]) {
                                    const imgDoc: any = await ImageTem.findOneAndDelete({ originalName: row[key].trim() });
                                    if (imgDoc) images.push(imgDoc.url);
                                }
                            }

                            // -------- FEATURES ----------
                            const features = row.features
                                ? row.features.split(",").map((f: string) => f.trim())
                                : [];

                            // -------- CREATE PRODUCT ----------
                            await Product.create({
                                productName: row.productName.trim(),
                                brand: brand._id,
                                priority: Number(row.priority) || 0,
                                category: row.category?.trim(),
                                imageUrl: images,
                                // mrp: Number(row.mrp) || 0,
                                origin: originId,
                                yearOfManufacturer: yomId,
                                width: Number(row.width) || undefined,
                                height: Number(row.height) || undefined,
                                size: row.size?.trim(),
                                description: row.description?.trim(),
                                features,
                                createdBY: null
                            });

                        }

                        fs.unlinkSync(csvPath);
                        resolve({});
                    })
            } catch (err) {
                reject(err);
            }
        });
    }




} 