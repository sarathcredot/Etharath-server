
import { Order } from "./../../models/order"
import { Claim } from "./../../models/claim"
import { User } from "../../models/user"
import { Response } from "express"
import { format } from "@fast-csv/format"
import { USER_ROLES } from "../../utils/constants"
import mongoose from "mongoose"






export const bulkServices = {



    streamOrders: (userData: any, res: Response) => {

        try {


            let id

            if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                id = userData?.vendorId
            } else {

                id = userData?._id
            }

            const query = {

                vendorId: new mongoose.Types.ObjectId(id),
                isDeleted: false
            }


            const pipeline: any[] = [
                { $match: query },

                // Product details
                {
                    $lookup: {
                        from: "productstocksvenders",
                        localField: "stockIdByVendor",
                        foreignField: "_id",
                        as: "stockDetails",
                    },
                },
                { $unwind: "$stockDetails" },
                {
                    $lookup: {
                        from: "products",
                        localField: "stockDetails.productId",
                        foreignField: "_id",
                        as: "productDetails",
                    },
                },
                { $unwind: "$productDetails" },

                // vendor details
                {
                    $lookup: {
                        from: "users",
                        localField: "stockDetails.requestedBy",
                        foreignField: "_id",
                        as: "vendorDetails",
                    },
                },
                { $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true } },

                //  vendor kyc details
                {
                    $lookup: {
                        from: "kycs",
                        localField: "vendorDetails._id",
                        foreignField: "createdBy",
                        as: "vendorKycDetails",
                    }
                },
                { $unwind: { path: "$vendorKycDetails", preserveNullAndEmptyArrays: true } },


                // User (customer) details
                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "userDetails",
                    }
                },
                {
                    $lookup: {
                        from: "kycs",
                        localField: "userId",
                        foreignField: "createdBy",
                        as: "kycDetails",
                    }
                },
                { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

                {
                    $lookup: {
                        from: "temporaryusers",
                        localField: "userId",
                        foreignField: "_id",
                        as: "tempUserDetails",
                    }
                },

                {
                    $addFields: {
                        userDetails: {
                            $cond: {
                                if: { $gt: [{ $size: "$userDetails" }, 0] },
                                then: { $arrayElemAt: ["$userDetails", 0] },
                                else: { $arrayElemAt: ["$tempUserDetails", 0] }
                            }
                        }
                    }
                },

            ];

            const safePhone = (v: any) => (v ? `="${String(v)}"` : "");
            const fileName = `orders_export_${new Date().toISOString().slice(0, 10)}.csv`;

            // ✅ Set headers first
            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

            const csvStream = format({ headers: true });
            csvStream.pipe(res);

            let index = 1;
            const cursor: any = Order.aggregate(pipeline).cursor({ batchSize: 500 });



            cursor.on("data", (item: any) => {
                csvStream.write({

                    "#": index++,

                    "Order ID": item.orderId || "",

                    "Item": item.productDetails.productName || "",

                    "Order Date": item.orderDate ? new Date(item.orderDate).toISOString().slice(0, 10) : "",

                    "Quantity": item.quantity || 0,

                    "Amount": item.totalAmount || 0,

                    "Vendor": item?.vendorKycDetails?.business_name || "",

                    "Ordered By": item?.userDetails?.userName || "",

                    "Phone": safePhone(item?.userDetails?.phone),

                    "Location": item?.kycDetails?.shop_location || item?.userDetails?.address || "",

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



        } catch (error) {



        }

    },


    streamClaims: (userData: any, res: Response) => {

        try {


            let id

            if (userData?.role === USER_ROLES.VENDOR_EMPLOYEE) {

                id = userData?.vendorId
            } else {

                id = userData?._id
            }

            const query = {

                vendorId: new mongoose.Types.ObjectId(id),
                isDeleted: false
            }

            let pipeline = [

                {
                    $match: query
                },
                // order details

                {
                    $lookup: {
                        from: "orders",
                        localField: "orderId",
                        foreignField: "_id",
                        as: "orderDetails"
                    }
                },

                {
                    $lookup: {
                        from: "temporaryorders",
                        localField: "orderId",
                        foreignField: "_id",
                        as: "tempOrderDetails"
                    }
                },

                {
                    $addFields: {
                        orderDetails: {
                            $cond: {
                                if: { $gt: [{ $size: "$orderDetails" }, 0] },
                                then: { $arrayElemAt: ["$orderDetails", 0] },
                                else: { $arrayElemAt: ["$tempOrderDetails", 0] }
                            }
                        }
                    }
                },

                {
                    $lookup: {
                        from: "productstocksvenders",
                        localField: "orderDetails.stockIdByVendor",
                        foreignField: "_id",
                        as: "stockDetails"
                    }
                },

                {
                    $unwind: { path: "$stockDetails", preserveNullAndEmptyArrays: true }
                },


                // product details


                {
                    $lookup: {
                        from: "products",
                        localField: "stockDetails.productId",
                        foreignField: "_id",
                        as: "productDetails"
                    }
                },

                {
                    $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true }
                },

                {
                    $lookup: {
                        from: "users",
                        localField: "stockDetails.requestedBy",
                        foreignField: "_id",
                        as: "vendorDetails",
                    },
                },
                { $unwind: { path: "$vendorDetails", preserveNullAndEmptyArrays: true } },

                //  vendor kyc details
                {
                    $lookup: {
                        from: "kycs",
                        localField: "vendorDetails._id",
                        foreignField: "createdBy",
                        as: "vendorKycDetails",
                    }
                },
                { $unwind: { path: "$vendorKycDetails", preserveNullAndEmptyArrays: true } },


                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "userDetails",
                    }
                },

                {
                    $lookup: {
                        from: "kycs",
                        localField: "userId",
                        foreignField: "createdBy",
                        as: "kycDetails",
                    }
                },
                { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: "temporaryusers",
                        localField: "userId",
                        foreignField: "_id",
                        as: "tempUserDetails",
                    }
                },

                {
                    $addFields: {
                        userDetails: {
                            $cond: {
                                if: { $gt: [{ $size: "$userDetails" }, 0] },
                                then: { $arrayElemAt: ["$userDetails", 0] },
                                else: { $arrayElemAt: ["$tempUserDetails", 0] }
                            }
                        }
                    }
                },


            ]

            const safePhone = (v: any) => (v ? `="${String(v)}"` : "");
            const fileName = `claims_export_${new Date().toISOString().slice(0, 10)}.csv`;

            // ✅ Set headers first
            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

            const csvStream = format({ headers: true });
            csvStream.pipe(res);

            let index = 1;
            const cursor: any = Claim.aggregate(pipeline).cursor({ batchSize: 500 });



            cursor.on("data", (item: any) => {
                csvStream.write({

                    "#": index++,

                    "Claim ID": item.claimId || "",

                    "Item": item.productDetails.productName || "",

                    "Claim Date": item.createdAt ? new Date(item.createdAt).toISOString().slice(0, 10) : "",

                    "Quantity": item.claimProductQuantity || 0,

                    "Vendor": item?.vendorKycDetails?.business_name || "",

                    "Claimed By": item?.userDetails?.userName || "",

                    "Phone": safePhone(item?.userDetails?.phone),

                    "Location": item?.kycDetails?.shop_location || item?.userDetails?.address || "",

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



        } catch (error) {



        }

    },




}
