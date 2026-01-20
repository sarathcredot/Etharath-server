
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
import { Parser } from "json2csv";
import { User } from "../../models/user";
import { format } from "@fast-csv/format";
import { Response } from "express";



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
                const uploadedImages: any[] = [];
                const directory = await unzipper.Open.buffer(file.buffer);

                for (const zipFile of directory.files) {

                    // ❌ Skip directories
                    if (zipFile.type === "Directory") continue;

                    // ❌ Skip macOS metadata folder
                    if (zipFile.path.startsWith("__MACOSX/")) continue;

                    const originalName = zipFile.path.split("/").pop();

                    // ❌ Skip hidden + AppleDouble files
                    if (!originalName || originalName.startsWith("._") || originalName.startsWith(".")) {
                        continue;
                    }

                    // ✅ Allow only images
                    if (!/\.(png|jpg|jpeg|webp|gif)$/i.test(originalName)) {
                        continue;
                    }

                    const fileBuffer = await zipFile.buffer();
                    const fileName = `${Date.now()}-${originalName}`;
                    const url = await uploadImage(fileName, fileBuffer);

                    uploadedImages.push({
                        originalName,
                        url
                    });
                }

                if (uploadedImages.length > 0) {
                    await ImageTem.insertMany(uploadedImages);
                }

                resolve(uploadedImages);

            } catch (error) {
                reject(error);
            }
        });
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
                                    const doc1 = await ImageTem.findOne({
                                        originalName: row.imageUrl.trim()
                                    });

                                    if (doc1) {
                                        img1 = doc1.url

                                    } else {

                                        img1 = "./dummy.png";
                                    }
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
                            // delete images
                            fs.unlinkSync(file);
                            await ImageTem.deleteMany()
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

    importAttributes: (filePath: string) => {
        return new Promise(async (resolve, reject) => {
            try {
                const rows: any[] = [];

                fs.createReadStream(filePath)
                    .pipe(csvParser())
                    .on("data", (row) => rows.push(row))
                    .on("end", async () => {

                        /* ======================
                           FETCH EXISTING DATA
                        ======================= */
                        const existing = await Attributes.findOne({}).lean();

                        const originMap = new Map<string, any>();
                        const yomMap = new Map<string, any>();

                        // Existing origins
                        if (existing?.origin?.length) {
                            for (const o of existing.origin) {
                                originMap.set(o.value.toLowerCase(), o);
                            }
                        }

                        // Existing years
                        if (existing?.yearOfManufacturer?.length) {
                            for (const y of existing.yearOfManufacturer) {
                                yomMap.set(y.value.toLowerCase(), y);
                            }
                        }

                        /* ======================
                           PROCESS CSV
                        ======================= */
                        for (const r of rows) {

                            // ORIGIN
                            if (r.origin_value && r.origin_value.trim()) {
                                const key = r.origin_value.trim().toLowerCase();

                                if (!originMap.has(key)) {
                                    originMap.set(key, {
                                        value: r.origin_value.trim(),
                                        priority: Number(r.origin_priority) || 0
                                    });
                                }
                            }

                            // YEAR OF MANUFACTURER
                            if (r.year_value && r.year_value.trim()) {
                                const key = r.year_value.trim().toLowerCase();

                                if (!yomMap.has(key)) {
                                    yomMap.set(key, {
                                        value: r.year_value.trim(),
                                        priority: Number(r.year_priority) || 0
                                    });
                                }
                            }
                        }

                        /* ======================
                           FINAL ARRAYS
                        ======================= */
                        const finalOriginArr = Array.from(originMap.values());
                        const finalYomArr = Array.from(yomMap.values());

                        /* ======================
                           DB UPDATE (REPLACE ARRAYS)
                        ======================= */
                        await Attributes.updateOne(
                            {},
                            {
                                $set: {
                                    origin: finalOriginArr,
                                    yearOfManufacturer: finalYomArr
                                }
                            },
                            { upsert: true }
                        );

                        fs.unlinkSync(filePath);

                        resolve({
                            success: true,
                            originCount: finalOriginArr.length,
                            yearCount: finalYomArr.length
                        });
                    })
                    .on("error", reject);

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
                                    const imgDoc: any = await ImageTem.findOne({ originalName: row[key].trim() });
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
                                addToList: true,
                                createdBY: null
                            });

                        }
                        // delete images
                        await ImageTem.deleteMany()
                        fs.unlinkSync(csvPath);
                        resolve({});
                    })
            } catch (err) {
                reject(err);
            }
        });
    },

    exportUserDataOld: (role: any) => {
        return new Promise(async (resolve, reject) => {
            try {
                const matchUser: any = {
                    role,
                    isAccount_deleted: false,
                };

                const rows = await User.aggregate([
                    { $match: matchUser },

                    // KYC
                    {
                        $lookup: {
                            from: "kycs",
                            localField: "_id",
                            foreignField: "createdBy",
                            as: "kycDetais",
                        },
                    },
                    { $unwind: { path: "$kycDetais", preserveNullAndEmptyArrays: true } },

                    // Orders (conditional match)
                    {
                        $lookup: {
                            from: "orders",
                            let: { uid: "$_id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            // if role == vendor => orders.vendorId == uid
                                            // else => orders.userId == uid
                                            $eq: [
                                                role === "vendor" ? "$vendorId" : "$userId",
                                                "$$uid",
                                            ],
                                        },
                                    },
                                },
                                { $project: { _id: 1 } }, // keep small
                            ],
                            as: "orders",
                        },
                    },

                    { $addFields: { orderCount: { $size: "$orders" } } },


                    // claims (conditional match)
                    {
                        $lookup: {
                            from: "claims",
                            let: { uid: "$_id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            // if role == vendor => orders.vendorId == uid
                                            // else => orders.userId == uid
                                            $eq: [
                                                role === "vendor" ? "$vendorId" : "$userId",
                                                "$$uid",
                                            ],
                                        },
                                    },
                                },
                                { $project: { _id: 1 } }, // keep small
                            ],
                            as: "claims",
                        },
                    },

                    { $addFields: { claimCount: { $size: "$claims" } } },

                    // (optional) output fields
                    {
                        $project: {
                            userName: 1,
                            email: 1,
                            phoneNumber: 1,
                            role: 1,
                            createdAt: 1,
                            orderCount: 1,
                            claimCount: 1,
                            kycDetais: 1,
                        },
                    },
                    { $sort: { createdAt: -1 } },
                ]);

                const safePhone = (v: any) => (v ? `="${String(v)}"` : "");


                // --- Map to flat export format (nice headers + safe fallbacks) ---
                const exportData = rows.map((item: any, index: number) => ({
                    index: index + 1,
                    businessName: item.kycDetais?.business_name || item.kycDetais?.shop_name || "",
                    contactPerson: item.userName || "",
                    email: item.kycDetais?.email || item.email || "",
                    phoneNumber: safePhone(item.kycDetais?.phoneNumber || item.phoneNumber || ""),
                    location: item.kycDetais?.location || item.kycDetais?.shop_location || "",
                    orderCount: item.orderCount ?? 0,
                    claimCount: item.claimCount ?? 0,
                }));

                // --- CSV headers (labels) ---
                const fields = [
                    { label: "#", value: "index" },
                    { label: "Business Name", value: "businessName" },
                    { label: "Contact Person", value: "contactPerson" },
                    { label: "Email", value: "email" },
                    { label: "Phone Number", value: "phoneNumber" },
                    { label: "Location", value: "location" },
                    { label: "Order Count", value: "orderCount" },
                    { label: "Claim Count", value: "claimCount" },
                ];

                const parser = new Parser({ fields });
                const csv = parser.parse(exportData);

                const fileName = `users_export_${role}_${new Date().toISOString().slice(0, 10)}.csv`;

                resolve({ fileName, csv });


            } catch (error: any) {

                reject(error?.message || error);

            }
        });
    },


    streamUserData: async (role: any, res: Response) => {
        const matchUser: any = {
            role,
            isAccount_deleted: false,
        };

        const safePhone = (v: any) => (v ? `="${String(v)}"` : "");

        // ✅ Use $count in lookup to avoid building big arrays
        const pipeline: any[] = [
            { $match: matchUser },

            // KYC
            {
                $lookup: {
                    from: "kycs",
                    localField: "_id",
                    foreignField: "createdBy",
                    as: "kycDetais",
                },
            },
            { $unwind: { path: "$kycDetais", preserveNullAndEmptyArrays: true } },

            // Orders count
            {
                $lookup: {
                    from: "orders",
                    let: { uid: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: [role === "vendor" ? "$vendorId" : "$userId", "$$uid"],
                                },
                            },
                        },
                        { $count: "count" },
                    ],
                    as: "ordersAgg",
                },
            },
            {
                $addFields: {
                    orderCount: {
                        $ifNull: [{ $arrayElemAt: ["$ordersAgg.count", 0] }, 0],
                    },
                },
            },

            // Claims count
            {
                $lookup: {
                    from: "claims",
                    let: { uid: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: [role === "vendor" ? "$vendorId" : "$userId", "$$uid"],
                                },
                            },
                        },
                        { $count: "count" },
                    ],
                    as: "claimsAgg",
                },
            },
            {
                $addFields: {
                    claimCount: {
                        $ifNull: [{ $arrayElemAt: ["$claimsAgg.count", 0] }, 0],
                    },
                },
            },

            {
                $project: {
                    userName: 1,
                    email: 1,
                    phoneNumber: 1,
                    role: 1,
                    createdAt: 1,
                    orderCount: 1,
                    claimCount: 1,
                    kycDetais: 1,
                    // ordersAgg: 0,
                    // claimsAgg: 0,
                },
            },

            { $sort: { createdAt: -1 } },
        ];

        const fileName = `users_export_${role}_${new Date().toISOString().slice(0, 10)}.csv`;

        // ✅ Set headers first
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

        // ✅ Create CSV stream + headers same as your fields
        const csvStream = format({ headers: true });
        csvStream.pipe(res);

        // ✅ Stream Mongo aggregation results (no rows array)
        let index = 1;
        const cursor: any = User.aggregate(pipeline).cursor({ batchSize: 500 });

        cursor.on("data", (item: any) => {
            csvStream.write({
                "#": index++,
                "Business Name":
                    item.kycDetais?.business_name || item.kycDetais?.shop_name || "",
                "Contact Person": item.userName || "",
                Email: item.kycDetais?.email || item.email || "",
                "Phone Number": safePhone(item.kycDetais?.phoneNumber || item.phoneNumber || ""),
                Location: item.kycDetais?.location || item.kycDetais?.shop_location || "",
                "Order Count": item.orderCount ?? 0,
                "Claim Count": item.claimCount ?? 0,
            });
        });

        cursor.on("end", () => {
            csvStream.end(); // finishes response
        });

        cursor.on("error", (err: any) => {
            console.error("Export cursor error:", err);
            try { csvStream.end(); } catch (_) { }
            try { res.end(); } catch (_) { }
        });
    },







} 