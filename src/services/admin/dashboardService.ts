
import { User } from "../../models/user"
import { Order } from "../../models/order"
import { USER_ROLES } from "../../utils/constants"
import { Product, ProductStockVender } from "../../models/product"
import { SubOrder } from "../../models/subscriptionOrdes"
import { PipelineStage } from "mongoose";
import { SubscriptionPlan } from "../../models/subscription"




type FilterType = "day" | "week" | "month" | "year";

interface TimelineParams {
    filter: any;
    role: any;
    year?: any;
    chartType: any
}



export const adminDashboardServices = {


    // total and this month count of vendor , retailer , sales executives and order

    getTotalAndThisMonthCountOld: () => {

        return new Promise(async (resolve, reject) => {

            try {


                const startOfMonth = new Date();
                startOfMonth.setDate(1);
                startOfMonth.setHours(0, 0, 0, 0);

                // this month
                const endOfMonth = new Date(startOfMonth);
                endOfMonth.setMonth(endOfMonth.getMonth() + 1);

                // last month 
                const startOfLastMonth = new Date(startOfMonth);
                startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);
                const endOfLastMonth = new Date(startOfMonth);


                const [
                    totalVendors,
                    thisMonthVendor,
                    lastMonthVenor,

                    totalRetailers,
                    thisMonthRetailers,
                    lastMonthRetailer,

                    totalSalesExecutives,
                    thisMonthSalesExecutives,
                    lastMonthSalesExecutives,

                    totalOrders,
                    thisMonthOrder,
                    lastMOnthOrder

                ] = await Promise.all([


                    // find total vendord count

                    User.countDocuments({ role: USER_ROLES.VENDER }),

                    // this month account created vendors conunt

                    User.countDocuments({
                        role: USER_ROLES.VENDER,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth }
                    }),

                    // find last month vendord count

                    User.countDocuments({
                        role: USER_ROLES.VENDER,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth }
                    }),

                    // find total retailers count

                    User.countDocuments({ role: USER_ROLES.RETAILER }),

                    // this month account created retailers conunt

                    User.countDocuments({
                        role: USER_ROLES.RETAILER,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth }
                    }),

                    // find last month vendord count

                    User.countDocuments({
                        role: USER_ROLES.RETAILER,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth }
                    }),


                    // find total sales executives count

                    User.countDocuments({ role: USER_ROLES.SALES_EXECUTIVE }),

                    // this month account created sales executives conunt

                    User.countDocuments({
                        role: USER_ROLES.SALES_EXECUTIVE,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth }
                    }),

                    // find last month sales executives count

                    User.countDocuments({
                        role: USER_ROLES.SALES_EXECUTIVE,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth }
                    }),


                    // find total order count

                    Order.countDocuments(),

                    // this month order conunt

                    Order.countDocuments({

                        createdAt: { $gte: startOfMonth, $lt: endOfMonth }
                    }),

                    // find last month order count

                    Order.countDocuments({

                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth }
                    }),


                ])


                resolve({

                    vendor: {

                        total: totalVendors ?? 0,
                        thisMonth: thisMonthVendor ?? 0,
                        lastMonth: lastMonthVenor ?? 0
                    },

                    retailer: {

                        total: totalRetailers ?? 0,
                        thisMonth: thisMonthRetailers ?? 0,
                        lastMonth: lastMonthRetailer ?? 0
                    },

                    salesExecutives: {

                        total: totalSalesExecutives ?? 0,
                        thisMonth: thisMonthSalesExecutives ?? 0,
                        lastMonth: lastMonthSalesExecutives ?? 0

                    },

                    order: {

                        total: totalOrders ?? 0,
                        thisMonth: thisMonthOrder ?? 0,
                        lastMonth: lastMonthVenor ?? 0
                    }
                })


            } catch (error: any) {

                reject(error.message)
            }

        })
    },

    // ✅ Adds Product counts also (total / thisMonth / lastMonth) + active/deactive split if you want
    // NOTE: Fixes a small bug in your original code: lastMonth order was returning lastMonthVenor.

    getTotalAndThisMonthCount: () => {
        return new Promise(async (resolve, reject) => {
            try {
                const startOfMonth = new Date();
                startOfMonth.setDate(1);
                startOfMonth.setHours(0, 0, 0, 0);

                // this month end
                const endOfMonth = new Date(startOfMonth);
                endOfMonth.setMonth(endOfMonth.getMonth() + 1);

                // last month range
                const startOfLastMonth = new Date(startOfMonth);
                startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);
                const endOfLastMonth = new Date(startOfMonth);

                const [
                    // Vendors
                    totalVendors,
                    thisMonthVendor,
                    lastMonthVendor,

                    // Retailers
                    totalRetailers,
                    thisMonthRetailers,
                    lastMonthRetailer,

                    // Sales Executives
                    totalSalesExecutives,
                    thisMonthSalesExecutives,
                    lastMonthSalesExecutives,

                    // Orders
                    totalOrders,
                    thisMonthOrder,
                    lastMonthOrder,

                    // ✅ Products (TOTAL / THIS MONTH / LAST MONTH)
                    totalProducts,
                    thisMonthProducts,
                    lastMonthProducts,

                    // ✅ Optional: active/deactive totals (based on isSuspend)
                    activeProducts,
                    deactiveProducts,

                    // ✅ Optional: active/deactive created this month
                    thisMonthActiveProducts,
                    thisMonthDeactiveProducts,

                    // ✅ Optional: active/deactive created last month
                    lastMonthActiveProducts,
                    lastMonthDeactiveProducts,
                ] = await Promise.all([
                    // ---------------- Vendors ----------------
                    User.countDocuments({ role: USER_ROLES.VENDER }),
                    User.countDocuments({
                        role: USER_ROLES.VENDER,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),
                    User.countDocuments({
                        role: USER_ROLES.VENDER,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),

                    // ---------------- Retailers ----------------
                    User.countDocuments({ role: USER_ROLES.RETAILER }),
                    User.countDocuments({
                        role: USER_ROLES.RETAILER,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),
                    User.countDocuments({
                        role: USER_ROLES.RETAILER,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),

                    // ---------------- Sales Executives ----------------
                    User.countDocuments({ role: USER_ROLES.SALES_EXECUTIVE }),
                    User.countDocuments({
                        role: USER_ROLES.SALES_EXECUTIVE,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),
                    User.countDocuments({
                        role: USER_ROLES.SALES_EXECUTIVE,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),

                    // ---------------- Orders ----------------
                    Order.countDocuments(),
                    Order.countDocuments({

                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),
                    Order.countDocuments({

                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),

                    // ---------------- ✅ Products ----------------
                    Product.countDocuments({ addToList: true }),
                    Product.countDocuments({
                        addToList: true,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),
                    Product.countDocuments({
                        addToList: true,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),

                    // ✅ Optional: Product active/deactive totals
                    Product.countDocuments({ isSuspend: false }),
                    Product.countDocuments({ isSuspend: true }),

                    // ✅ Optional: this month active/deactive
                    Product.countDocuments({
                        isSuspend: false,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),
                    Product.countDocuments({
                        isSuspend: true,
                        createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                    }),

                    // ✅ Optional: last month active/deactive
                    Product.countDocuments({
                        isSuspend: false,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),
                    Product.countDocuments({
                        isSuspend: true,
                        createdAt: { $gte: startOfLastMonth, $lt: endOfLastMonth },
                    }),
                ]);

                resolve({
                    vendor: {
                        total: totalVendors ?? 0,
                        thisMonth: thisMonthVendor ?? 0,
                        lastMonth: lastMonthVendor ?? 0,
                    },

                    retailer: {
                        total: totalRetailers ?? 0,
                        thisMonth: thisMonthRetailers ?? 0,
                        lastMonth: lastMonthRetailer ?? 0,
                    },

                    salesExecutives: {
                        total: totalSalesExecutives ?? 0,
                        thisMonth: thisMonthSalesExecutives ?? 0,
                        lastMonth: lastMonthSalesExecutives ?? 0,
                    },

                    order: {
                        total: totalOrders ?? 0,
                        thisMonth: thisMonthOrder ?? 0,
                        lastMonth: lastMonthOrder ?? 0, // ✅ fixed bug
                    },

                    // ✅ Added product block
                    product: {
                        total: totalProducts ?? 0,
                        thisMonth: thisMonthProducts ?? 0,
                        lastMonth: lastMonthProducts ?? 0,

                        // Optional: active/deactive breakdown
                        activeTotal: activeProducts ?? 0,
                        deactiveTotal: deactiveProducts ?? 0,

                        activeThisMonth: thisMonthActiveProducts ?? 0,
                        deactiveThisMonth: thisMonthDeactiveProducts ?? 0,

                        activeLastMonth: lastMonthActiveProducts ?? 0,
                        deactiveLastMonth: lastMonthDeactiveProducts ?? 0,
                    },
                });
            } catch (error: any) {
                reject(error.message);
            }
        });
    },


    // get count data for graphical display

    // getTotalCountBasedTimeLineOld: async ({ filter, role, year, order }: { filter: any, role: any, year: any, order: any }) => {

    //     const now = new Date();
    //     const selectedYear = year || now.getFullYear();

    //     let startDate: Date;
    //     let endDate: Date;
    //     let groupExpr: any;
    //     let totalSlots = 0;

    //     /* =========================
    //        DATE RANGE + GROUPING
    //     ========================== */

    //     switch (filter) {

    //         /* ---------- DAY (Today – Hourly) ---------- */
    //         case "day":
    //             startDate = new Date(
    //                 selectedYear,
    //                 now.getMonth(),
    //                 now.getDate()
    //             );
    //             endDate = new Date(startDate);
    //             endDate.setDate(endDate.getDate() + 1);

    //             groupExpr = { $hour: "$createdAt" };
    //             totalSlots = 24;
    //             break;

    //         /* ---------- WEEK (Last 4 Weeks) ---------- */
    //         case "week":
    //             startDate = new Date(now);
    //             startDate.setDate(startDate.getDate() - 28);

    //             endDate = now;

    //             groupExpr = { $week: "$createdAt" };
    //             totalSlots = 4;
    //             break;

    //         /* ---------- MONTH (Jan – Dec) ---------- */
    //         case "month":
    //             startDate = new Date(selectedYear, 0, 1);
    //             endDate = new Date(selectedYear + 1, 0, 1);

    //             groupExpr = { $month: "$createdAt" };
    //             totalSlots = 12;
    //             break;

    //         /* ---------- YEAR (Last 5 Years) ---------- */
    //         case "year":
    //             startDate = new Date(selectedYear - 4, 0, 1);
    //             endDate = new Date(selectedYear + 1, 0, 1);

    //             groupExpr = { $year: "$createdAt" };
    //             totalSlots = 5;
    //             break;

    //         /* ---------- DEFAULT (fallback to current year: Jan–Dec) ---------- */
    //         default:
    //             // Ensure variables are assigned even if an unexpected filter is passed
    //             startDate = new Date(selectedYear, 0, 1);
    //             endDate = new Date(selectedYear + 1, 0, 1);
    //             groupExpr = { $month: "$createdAt" };
    //             totalSlots = 12;
    //             break;
    //     }

    //     /* =========================
    //        AGGREGATION QUERY
    //     ========================== */

    //     const rawData = await User.aggregate([
    //         {
    //             $match: {
    //                 role,
    //                 createdAt: {
    //                     $gte: startDate,
    //                     $lt: endDate
    //                 }
    //             }
    //         },
    //         {
    //             $group: {
    //                 _id: {
    //                     period: groupExpr,
    //                     status: "$isVerified" // approved | pending | rejected
    //                 },
    //                 count: { $sum: 1 }
    //             }
    //         }
    //     ]);

    //     /* =========================
    //        FORMAT RESPONSE
    //     ========================== */

    //     const timeline: any[] = [];

    //     for (let i = 0; i < totalSlots; i++) {

    //         let periodValue: number;

    //         if (filter === "day") {
    //             periodValue = i;                // 0–23 hours
    //         } else if (filter === "week") {
    //             periodValue = i + 1;            // week 1–4
    //         } else if (filter === "month") {
    //             periodValue = i + 1;            // month 1–12
    //         } else {
    //             periodValue = selectedYear - 4 + i; // year
    //         }

    //         timeline.push({
    //             period: periodValue,
    //             approved: 0,
    //             pending: 0,
    //             rejected: 0,
    //             total: 0
    //         });
    //     }

    //     rawData.forEach(item => {

    //         let index = -1;

    //         if (filter === "day") {
    //             index = item._id.period;
    //         } else if (filter === "week") {
    //             index = item._id.period % 4;
    //         } else if (filter === "month") {
    //             index = item._id.period - 1;
    //         } else {
    //             index = item._id.period - (selectedYear - 4);
    //         }

    //         if (index >= 0 && index < timeline.length) {
    //             timeline[index][item._id.status] = item.count;
    //             timeline[index].total += item.count;
    //         }
    //     });

    //     /* =========================
    //        SUMMARY COUNTS
    //     ========================== */

    //     const startOfThisMonth = new Date(
    //         now.getFullYear(),
    //         now.getMonth(),
    //         1
    //     );

    //     const startOfLastMonth = new Date(
    //         now.getFullYear(),
    //         now.getMonth() - 1,
    //         1
    //     );

    //     const [thisMonth, lastMonth, totalUsers] = await Promise.all([
    //         User.countDocuments({
    //             role,
    //             createdAt: { $gte: startOfThisMonth }
    //         }),
    //         User.countDocuments({
    //             role,
    //             createdAt: {
    //                 $gte: startOfLastMonth,
    //                 $lt: startOfThisMonth
    //             }
    //         }),
    //         User.countDocuments({ role })
    //     ]);

    //     /* =========================
    //        FINAL RESPONSE
    //     ========================== */

    //     return {
    //         summary: {
    //             thisMonth,
    //             lastMonth,
    //             totalUsers
    //         },
    //         timeline
    //     };
    // },


    getTotalCountBasedTimeLineOld: async ({
        filter,
        role,
        year,
        order, // unused
    }: {
        filter: any;
        role: any;
        year: any;
        order: any;
    }) => {
        const now = new Date();
        const selectedYear = year || now.getFullYear();

        let startDate: Date;
        let endDate: Date;
        let totalSlots = 0;

        switch (filter) {
            case "day":
                startDate = new Date(selectedYear, now.getMonth(), now.getDate());
                endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + 1);
                totalSlots = 24;
                break;

            case "week":
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 28);
                endDate = now;
                totalSlots = 4;
                break;

            case "month":
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);
                totalSlots = 12;
                break;

            case "year":
                startDate = new Date(selectedYear - 4, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);
                totalSlots = 5;
                break;

            default:
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);
                totalSlots = 12;
                filter = "month";
                break;
        }

        const rawData = await User.aggregate([
            {
                $match: {
                    ...(role ? { role } : {}),
                    createdAt: { $gte: startDate, $lt: endDate },
                },
            },

            // Normalize status to approved | pending | rejected
            // Adjust this mapping to your schema:
            // - If isVerified is boolean: true => approved, false => pending
            // - If isVerified already stores strings, keep it
            // {
            //     $addFields: {
            //         statusNormalized: {
            //             $switch: {
            //                 branches: [
            //                     { case: { $eq: ["$isVerified", true] }, then: "approved" },
            //                     { case: { $eq: ["$isVerified", false] }, then: "pending" },

            //                     // If your DB sometimes stores "rejected" explicitly:
            //                     { case: { $eq: ["$isVerified", "rejected"] }, then: "rejected" },
            //                 ],
            //                 default: "pending",
            //             },
            //         },
            //     },
            // },

            {
                $addFields: {
                    statusNormalized: {
                        $let: {
                            vars: {
                                s: { $toLower: { $ifNull: ["$isVerified", "pending"] } },
                            },
                            in: {
                                $cond: [
                                    { $in: ["$$s", ["approved", "pending", "rejected"]] },
                                    "$$s",
                                    "pending",
                                ],
                            },
                        },
                    },
                },
            },

            // Create a slot index depending on filter
            {
                $addFields: {
                    slot: {
                        $switch: {
                            branches: [
                                // day: 0-23
                                { case: { $eq: [filter, "day"] }, then: { $hour: "$createdAt" } },

                                // week: 0-3 based on startDate
                                {
                                    case: { $eq: [filter, "week"] },
                                    then: {
                                        $floor: {
                                            $divide: [
                                                { $dateDiff: { startDate, endDate: "$createdAt", unit: "day" } },
                                                7,
                                            ],
                                        },
                                    },
                                },

                                // month: 0-11
                                {
                                    case: { $eq: [filter, "month"] },
                                    then: { $subtract: [{ $month: "$createdAt" }, 1] },
                                },

                                // year: 0-4
                                {
                                    case: { $eq: [filter, "year"] },
                                    then: { $subtract: [{ $year: "$createdAt" }, selectedYear - 4] },
                                },
                            ],
                            default: { $subtract: [{ $month: "$createdAt" }, 1] },
                        },
                    },
                },
            },

            {
                $group: {
                    _id: { slot: "$slot", status: "$statusNormalized" },
                    count: { $sum: 1 },
                },
            },
        ]);

        const timeline: any[] = [];
        for (let i = 0; i < totalSlots; i++) {
            let periodValue: number;

            if (filter === "day") periodValue = i;
            else if (filter === "week") periodValue = i + 1;
            else if (filter === "month") periodValue = i + 1;
            else periodValue = selectedYear - 4 + i;

            timeline.push({
                period: periodValue,
                approved: 0,
                pending: 0,
                rejected: 0,
                total: 0,
            });
        }

        rawData.forEach((item: any) => {
            const index = item._id.slot;
            if (index >= 0 && index < timeline.length) {
                const statusKey = item._id.status; // approved | pending | rejected
                if (timeline[index][statusKey] !== undefined) {
                    timeline[index][statusKey] = item.count;
                }
                timeline[index].total += item.count;
            }
        });

        const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const [thisMonth, lastMonth, totalUsers] = await Promise.all([
            User.countDocuments({ ...(role ? { role } : {}), createdAt: { $gte: startOfThisMonth } }),
            User.countDocuments({
                ...(role ? { role } : {}),
                createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth },
            }),
            User.countDocuments({ ...(role ? { role } : {}) }),
        ]);

        return {
            summary: { thisMonth, lastMonth, totalUsers },
            timeline,
        };
    },


    getTotalCountBasedTimeLine: async ({
        filter,
        role,
        year,
        order, // unused
    }: {
        filter: any;
        role: any;
        year: any;
        order: any;
    }) => {
        const now = new Date();
        const selectedYear = year || now.getFullYear();

        let startDate: Date;
        let endDate: Date;
        let totalSlots = 0;

        // For dynamic summary (previous period)
        let prevStartDate: Date;

        switch (filter) {
            case "day": {
                startDate = new Date(selectedYear, now.getMonth(), now.getDate());
                endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + 1);

                prevStartDate = new Date(startDate);
                prevStartDate.setDate(prevStartDate.getDate() - 1);

                totalSlots = 24;
                break;
            }

            case "week": {
                // last 28 days split into 4 weekly buckets
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 28);
                endDate = now;

                prevStartDate = new Date(startDate);
                prevStartDate.setDate(prevStartDate.getDate() - 28);

                totalSlots = 4;
                break;
            }

            case "month": {
                // selected year Jan->Jan
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);

                prevStartDate = new Date(selectedYear - 1, 0, 1);

                totalSlots = 12;
                break;
            }

            case "year": {
                // last 5 years including selectedYear
                startDate = new Date(selectedYear - 4, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);

                // previous 5-year window
                prevStartDate = new Date(selectedYear - 9, 0, 1);

                totalSlots = 5;
                break;
            }

            default: {
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);

                prevStartDate = new Date(selectedYear - 1, 0, 1);

                totalSlots = 12;
                filter = "month";
                break;
            }
        }

        const matchStage: any = {
            createdAt: { $gte: startDate, $lt: endDate },
            ...(role ? { role } : {}),
        };

        const rawData = await User.aggregate([
            { $match: matchStage },

            // Normalize status to approved | pending | rejected
            {
                $addFields: {
                    statusNormalized: {
                        $let: {
                            vars: {
                                // if isVerified is boolean, $toLower will fail; handle it safely:
                                s: {
                                    $cond: [
                                        { $eq: [{ $type: "$isVerified" }, "bool"] },
                                        { $cond: ["$isVerified", "approved", "pending"] },
                                        { $toLower: { $ifNull: ["$isVerified", "pending"] } },
                                    ],
                                },
                            },
                            in: {
                                $cond: [
                                    { $in: ["$$s", ["approved", "pending", "rejected"]] },
                                    "$$s",
                                    "pending",
                                ],
                            },
                        },
                    },
                },
            },

            // Create a slot index depending on filter
            {
                $addFields: {
                    slot: {
                        $switch: {
                            branches: [
                                // day: 0-23
                                {
                                    case: { $eq: [filter, "day"] },
                                    then: { $hour: "$createdAt" },
                                },

                                // week: 0-3 based on startDate (relative weeks, not calendar week)
                                {
                                    case: { $eq: [filter, "week"] },
                                    then: {
                                        $floor: {
                                            $divide: [
                                                {
                                                    $dateDiff: {
                                                        startDate: startDate,
                                                        endDate: "$createdAt",
                                                        unit: "day",
                                                    },
                                                },
                                                7,
                                            ],
                                        },
                                    },
                                },

                                // month: 0-11
                                {
                                    case: { $eq: [filter, "month"] },
                                    then: { $subtract: [{ $month: "$createdAt" }, 1] },
                                },

                                // year: 0-4 (relative to selectedYear-4)
                                {
                                    case: { $eq: [filter, "year"] },
                                    then: {
                                        $subtract: [{ $year: "$createdAt" }, selectedYear - 4],
                                    },
                                },
                            ],
                            default: { $subtract: [{ $month: "$createdAt" }, 1] },
                        },
                    },
                },
            },

            // ✅ IMPORTANT: Remove out-of-range buckets to prevent “wrong year/week” results
            {
                $match: {
                    slot: { $gte: 0, $lt: totalSlots },
                },
            },

            {
                $group: {
                    _id: { slot: "$slot", status: "$statusNormalized" },
                    count: { $sum: 1 },
                },
            },
        ]);

        // Build timeline skeleton
        const timeline: any[] = [];
        for (let i = 0; i < totalSlots; i++) {
            let periodValue: number;

            if (filter === "day") periodValue = i; // hour
            else if (filter === "week") periodValue = i + 1; // week 1-4 (relative)
            else if (filter === "month") periodValue = i + 1; // month 1-12
            else periodValue = selectedYear - 4 + i; // years

            timeline.push({
                period: periodValue,
                approved: 0,
                pending: 0,
                rejected: 0,
                total: 0,
            });
        }

        // Fill timeline
        rawData.forEach((item: any) => {
            const index = item._id.slot;
            if (index >= 0 && index < timeline.length) {
                const statusKey = item._id.status; // approved | pending | rejected
                if (timeline[index][statusKey] !== undefined) {
                    timeline[index][statusKey] = item.count;
                }
                timeline[index].total += item.count;
            }
        });

        /* =========================
           ✅ DYNAMIC SUMMARY (based on filter)
           currentPeriod = [startDate, endDate)
           previousPeriod = [prevStartDate, startDate)
        ========================== */

        const [currentPeriod, previousPeriod, totalUsers] = await Promise.all([
            User.countDocuments({
                ...(role ? { role } : {}),
                createdAt: { $gte: startDate, $lt: endDate },
            }),
            User.countDocuments({
                ...(role ? { role } : {}),
                createdAt: { $gte: prevStartDate, $lt: startDate },
            }),
            User.countDocuments({ ...(role ? { role } : {}) }),
        ]);

        return {
            summary: {
                currentPeriod,
                previousPeriod,
                totalUsers,
                filter,
                startDate,
                endDate,
            },
            timeline,
        };
    },


    // Example: Product analytics timeline (Active vs Deactive based on isSuspend)
    // Assumes you have: import Product from "...";  (Mongoose model)

    // ✅ Product timeline + summary with addToList:true applied everywhere correctly
    // Active/Deactive based on isSuspend

    getProductTotalCountBasedTimeLine: async ({
        filter,
        year,
        brand,
        category,
        origin,
        order, // unused
    }: {
        filter: any;
        year: any;
        brand?: any;
        category?: any;
        origin?: any;
        order: any;
    }) => {
        const now = new Date();
        const selectedYear = year || now.getFullYear();

        let startDate: Date;
        let endDate: Date;
        let totalSlots = 0;

        // previous period start (for summary)
        let prevStartDate: Date;

        switch (filter) {
            case "day": {
                startDate = new Date(selectedYear, now.getMonth(), now.getDate());
                endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + 1);

                prevStartDate = new Date(startDate);
                prevStartDate.setDate(prevStartDate.getDate() - 1);

                totalSlots = 24;
                break;
            }

            case "week": {
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 28);
                endDate = now;

                prevStartDate = new Date(startDate);
                prevStartDate.setDate(prevStartDate.getDate() - 28);

                totalSlots = 4;
                break;
            }

            case "month": {
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);

                prevStartDate = new Date(selectedYear - 1, 0, 1);

                totalSlots = 12;
                break;
            }

            case "year": {
                startDate = new Date(selectedYear - 4, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);

                prevStartDate = new Date(selectedYear - 9, 0, 1);

                totalSlots = 5;
                break;
            }

            default: {
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);

                prevStartDate = new Date(selectedYear - 1, 0, 1);

                totalSlots = 12;
                filter = "month";
                break;
            }
        }

        // ✅ Timeline matchStage: includes addToList:true
        const matchStage: any = {
            createdAt: { $gte: startDate, $lt: endDate },
            addToList: true,
            ...(brand ? { brand } : {}),
            ...(category ? { category } : {}),
            ...(origin ? { origin } : {}),
        };

        const rawData = await Product.aggregate([
            { $match: matchStage },

            // ✅ statusNormalized: active | deactive (based on isSuspend)
            {
                $addFields: {
                    statusNormalized: {
                        $cond: [{ $eq: ["$isSuspend", true] }, "deactive", "active"],
                    },
                },
            },

            // ✅ slot creation based on filter
            {
                $addFields: {
                    slot: {
                        $switch: {
                            branches: [
                                // day: 0-23
                                { case: { $eq: [filter, "day"] }, then: { $hour: "$createdAt" } },

                                // week: 0-3 (relative, last 28 days)
                                {
                                    case: { $eq: [filter, "week"] },
                                    then: {
                                        $floor: {
                                            $divide: [
                                                {
                                                    $dateDiff: {
                                                        startDate: startDate,
                                                        endDate: "$createdAt",
                                                        unit: "day",
                                                    },
                                                },
                                                7,
                                            ],
                                        },
                                    },
                                },

                                // month: 0-11
                                {
                                    case: { $eq: [filter, "month"] },
                                    then: { $subtract: [{ $month: "$createdAt" }, 1] },
                                },

                                // year: 0-4 (relative to selectedYear-4)
                                {
                                    case: { $eq: [filter, "year"] },
                                    then: { $subtract: [{ $year: "$createdAt" }, selectedYear - 4] },
                                },
                            ],
                            default: { $subtract: [{ $month: "$createdAt" }, 1] },
                        },
                    },
                },
            },

            // ✅ IMPORTANT: remove out-of-range buckets
            { $match: { slot: { $gte: 0, $lt: totalSlots } } },

            // group by slot + status
            {
                $group: {
                    _id: { slot: "$slot", status: "$statusNormalized" },
                    count: { $sum: 1 },
                },
            },
        ]);

        // ✅ Build timeline skeleton
        const timeline: any[] = [];
        for (let i = 0; i < totalSlots; i++) {
            let periodValue: number;

            if (filter === "day") periodValue = i; // hour 0..23
            else if (filter === "week") periodValue = i + 1; // week 1..4
            else if (filter === "month") periodValue = i + 1; // month 1..12
            else periodValue = selectedYear - 4 + i; // year labels

            timeline.push({
                period: periodValue,
                active: 0,
                deactive: 0,
                total: 0,
            });
        }

        // ✅ Fill timeline
        rawData.forEach((item: any) => {
            const index = item._id.slot;
            if (index >= 0 && index < timeline.length) {
                const statusKey = item._id.status; // active | deactive
                if (timeline[index][statusKey] !== undefined) {
                    timeline[index][statusKey] = item.count;
                }
                timeline[index].total += item.count;
            }
        });

        // ✅ Summary filters: includes addToList:true
        const summaryMatch: any = {
            addToList: true,
            ...(brand ? { brand } : {}),
            ...(category ? { category } : {}),
            ...(origin ? { origin } : {}),
        };

        // ✅ DYNAMIC SUMMARY (all use addToList:true via summaryMatch)
        const [
            currentPeriod,
            previousPeriod,
            totalProducts,
            activeProducts,
            deactiveProducts,
        ] = await Promise.all([
            Product.countDocuments({
                ...summaryMatch,
                createdAt: { $gte: startDate, $lt: endDate },
            }),
            Product.countDocuments({
                ...summaryMatch,
                createdAt: { $gte: prevStartDate, $lt: startDate },
            }),
            Product.countDocuments(summaryMatch),
            Product.countDocuments({ ...summaryMatch, isSuspend: false }),
            Product.countDocuments({ ...summaryMatch, isSuspend: true }),
        ]);

        return {
            summary: {
                currentPeriod,
                previousPeriod,
                totalProducts,
                activeProducts,
                deactiveProducts,
                filter,
                startDate,
                endDate,
            },
            timeline,
        };
    },






    getTotalCountBasedTimeLineOrders: async ({
        filter,
        year,
        order, // not used yet (sorting), kept for signature parity
    }: {
        filter: any;
        year: any;
        order: any;
    }) => {
        const now = new Date();
        const selectedYear = year || now.getFullYear();

        let startDate: Date;
        let endDate: Date;
        let totalSlots = 0;

        switch (filter) {
            case "day": {
                startDate = new Date(selectedYear, now.getMonth(), now.getDate());
                endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + 1);
                totalSlots = 24;
                break;
            }

            case "week": {
                // last 28 days, ending now
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 28);
                endDate = now;
                totalSlots = 4;
                break;
            }

            case "month": {
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);
                totalSlots = 12;
                break;
            }

            case "year": {
                startDate = new Date(selectedYear - 4, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);
                totalSlots = 5;
                break;
            }

            default: {
                startDate = new Date(selectedYear, 0, 1);
                endDate = new Date(selectedYear + 1, 0, 1);
                totalSlots = 12;
                filter = "month";
                break;
            }
        }

        const rawData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate, $lt: endDate },
                },
            },

            // Derive normalized status: pending | completed
            {
                $addFields: {
                    orderStatus: {
                        $cond: [
                            // If your delivery is boolean:
                            { $eq: ["$delivery", true] },
                            "completed",
                            "pending",
                        ],
                    },
                },
            },

            // Create a "slot" value based on filter
            {
                $addFields: {
                    slot: {
                        $switch: {
                            branches: [
                                // day: hour 0-23
                                {
                                    case: { $eq: [filter, "day"] },
                                    then: { $hour: "$createdAt" },
                                },

                                // week: bucket 0-3 using dateDiff / 7
                                {
                                    case: { $eq: [filter, "week"] },
                                    then: {
                                        $floor: {
                                            $divide: [
                                                { $dateDiff: { startDate, endDate: "$createdAt", unit: "day" } },
                                                7,
                                            ],
                                        },
                                    },
                                },

                                // month: month 1-12 -> convert to 0-11
                                {
                                    case: { $eq: [filter, "month"] },
                                    then: { $subtract: [{ $month: "$createdAt" }, 1] },
                                },

                                // year: year offset (selectedYear-4 .. selectedYear) -> convert to 0-4
                                {
                                    case: { $eq: [filter, "year"] },
                                    then: { $subtract: [{ $year: "$createdAt" }, selectedYear - 4] },
                                },
                            ],
                            default: { $subtract: [{ $month: "$createdAt" }, 1] },
                        },
                    },
                },
            },

            {
                $group: {
                    _id: {
                        slot: "$slot",
                        status: "$orderStatus",
                    },
                    count: { $sum: 1 },
                },
            },
        ]);

        // Init timeline
        const timeline: any[] = [];
        for (let i = 0; i < totalSlots; i++) {
            let periodValue: number;

            if (filter === "day") periodValue = i; // 0-23 hours
            else if (filter === "week") periodValue = i + 1; // week 1-4
            else if (filter === "month") periodValue = i + 1; // month 1-12
            else periodValue = selectedYear - 4 + i; // years

            timeline.push({
                period: periodValue,
                pending: 0,
                completed: 0,
                total: 0,
            });
        }

        // Fill timeline
        rawData.forEach((item: any) => {
            const idx = item._id.slot;
            if (idx >= 0 && idx < timeline.length) {
                timeline[idx][item._id.status] = item.count;
                timeline[idx].total += item.count;
            }
        });

        // Summary: thisMonth / lastMonth / totalOrders
        const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const [thisMonth, lastMonth, totalOrders] = await Promise.all([
            Order.countDocuments({ createdAt: { $gte: startOfThisMonth } }),
            Order.countDocuments({ createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } }),
            Order.countDocuments({}),
        ]);

        return {
            summary: {
                thisMonth,
                lastMonth,
                totalOrders,
            },
            timeline,
        };
    },



    // find top vendors. based on order and product stock count

    getTopDetails: ({ filter }: { filter: string }) => {

        return new Promise(async (resolve, reject) => {

            try {

                // find top vendors

                if (filter === USER_ROLES.VENDER) {

                    // Step 1: Aggregate order count per vendor
                    const orderCounts = await Order.aggregate([
                        {
                            $group: {
                                _id: "$vendorId",
                                orderCount: { $sum: 1 }
                            }
                        }
                    ]);

                    // Step 2: Aggregate product stock count per vendor
                    const stockCounts = await ProductStockVender.aggregate([
                        {
                            $group: {
                                _id: "$requestedBy", // vendor id
                                stockCount: { $sum: 1 }
                            }
                        }
                    ]);


                    // Step 3: Merge both counts
                    const combinedCountsMap: Record<string, any> = {};

                    orderCounts.forEach(item => {
                        combinedCountsMap[item._id.toString()] = {
                            vendorId: item._id,
                            orderCount: item.orderCount,
                            stockCount: 0
                        };
                    });

                    console.log("stockCounts = ", stockCounts)

                    stockCounts.forEach(item => {
                        console.log("item = ", item)
                        const id = item?._id?.toString();
                        if (combinedCountsMap[id]) {
                            combinedCountsMap[id].stockCount = item.stockCount;
                        } else {
                            combinedCountsMap[id] = {
                                vendorId: item._id,
                                orderCount: 0,
                                stockCount: item.stockCount
                            };
                        }
                    });


                    // Step 4: Convert map to array and sort by total (orderCount + stockCount) descending
                    const combinedCounts = Object.values(combinedCountsMap).sort((a, b) => {
                        const totalA = a.orderCount + a.stockCount;
                        const totalB = b.orderCount + b.stockCount;
                        return totalB - totalA; // largest first
                    });


                    // Step 5 (optional): Lookup vendor name from User collection

                    for (const vendor of combinedCounts) {
                        const vendorData: any = await User.findById(vendor.vendorId).select('userName');
                        vendor.vendorName = vendorData?.userName || "Unknown";
                    }


                    resolve(combinedCounts)




                }
                // find top retailer

                else if (filter === USER_ROLES.RETAILER) {


                    const result = await Order.aggregate([

                        {
                            $group: {
                                _id: "$userId", // retailer id
                                orderCount: { $sum: 1 }
                            }
                        },
                        {
                            $sort: { orderCount: -1 } // 🔥 Sort by orderCount descending
                        },
                        {
                            $lookup: {
                                from: "users",
                                localField: "_id",
                                foreignField: "_id",
                                as: "retailerDetails"
                            }
                        },

                        {
                            $unwind: "$retailerDetails"
                        },
                        {
                            $project: {
                                _id: 0,
                                retailerId: "$retailerDetails._id",
                                retailer: "$retailerDetails.userName",
                                orderCount: 1
                            }
                        },
                        { $limit: 7 }

                    ])


                    resolve(result)


                }

                // find top sales executives

                else if (filter === USER_ROLES.SALES_EXECUTIVE) {

                    const result = await Order.aggregate([

                        {
                            $group: {
                                _id: "$assignedToSalesAgent", // sales executives id
                                orderCount: { $sum: 1 }
                            }
                        },
                        {
                            $sort: { orderCount: -1 } //  Sort by orderCount descending
                        },

                        {
                            $lookup: {
                                from: "users",
                                localField: "_id",
                                foreignField: "_id",
                                as: "agentDetails"
                            }
                        },

                        {
                            $unwind: "$agentDetails"
                        },
                        {
                            $project: {
                                _id: 0,
                                agentId: "$agentDetails._id",
                                agentName: "$agentDetails.userName",
                                orderCount: 1
                            }
                        },
                        { $limit: 7 }

                    ])

                    resolve(result)

                }

                else if (filter === "order") {


                    const result = await Order.aggregate([
                        {
                            $match: {
                                // only get not canceled orders
                                status: { $ne: "cancelled" }
                            }
                        },

                        {
                            $sort: {
                                totalPrice: -1,
                                createdAt: -1
                            }
                        },

                        {
                            $lookup: {
                                from: "users",
                                localField: "userId",
                                foreignField: "_id",
                                as: "retailerDetails"
                            }
                        },
                        {
                            $unwind: "$retailerDetails"
                        },
                        {
                            $limit: 7
                        },
                    ])


                    resolve(result)
                }

                else if (filter === "product") {
                    const result = await Order.aggregate([
                        // Optional: ignore cancelled/deleted orders
                        {
                            $match: {
                                status: { $nin: ["cancelled", "deleted"] },
                                stockIdByVendor: { $ne: null },
                            },
                        },

                        // 1) join stock collection to get productId
                        {
                            $lookup: {
                                from: "productstocksvenders", // ✅ must match your real collection name
                                localField: "stockIdByVendor",
                                foreignField: "_id",
                                as: "stock",
                            },
                        },
                        { $unwind: "$stock" },

                        // 2) group by productId and count orders + sum quantity
                        {
                            $group: {
                                _id: "$stock.productId",
                                orderCount: { $sum: 1 },
                                totalQuantity: { $sum: "$quantity" },
                                totalRevenue: { $sum: "$totalPrice" },
                            },
                        },

                        // 3) sort highest first
                        { $sort: { orderCount: -1 } },

                        // 4) join products to get productName
                        {
                            $lookup: {
                                from: "products",
                                localField: "_id",
                                foreignField: "_id",
                                as: "product",
                            },
                        },
                        { $unwind: "$product" },

                        // 5) output format
                        {
                            $project: {
                                _id: 0,
                                productId: "$_id",
                                productName: "$product.productName",
                                orderCount: 1,
                                totalQuantity: 1,
                                totalRevenue: 1,
                                isSuspend: "$product.isSuspend",
                            },
                        },

                        { $limit: 7 },
                    ]);
                    return resolve(result);
                }

                else {

                    resolve([])
                }





            } catch (error: any) {


                reject(error)
            }
        })


    },


    //  find revenue data full time line

    getRevenueDetailsOld: () => {
        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();

                // ✅ ONLY paid subscriptions
                const baseMatch = {
                    paymentStatus: "paid",
                };

                // Use purchased_Date for analytics
                const dateField = "purchased_Date";

                // --- Date ranges ---
                const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const endToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

                // Last 7 days (including today)
                const startWeek = new Date(startToday);
                startWeek.setDate(startWeek.getDate() - 6);
                const endWeek = endToday;

                const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

                const startYear = new Date(now.getFullYear(), 0, 1);
                const endYear = new Date(now.getFullYear() + 1, 0, 1);

                const daysInThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

                // ✅ Helper pipeline (typed) — FIXES TS overload error
                const pipelineForRange = (startDate: Date, endDate: Date, slotExpr: any): PipelineStage[] => [
                    { $match: { ...baseMatch, [dateField]: { $gte: startDate, $lt: endDate } } },
                    { $addFields: { slot: slotExpr } },
                    {
                        $group: {
                            _id: "$slot",
                            revenue: { $sum: "$total_amount" },
                            orders: { $sum: 1 },
                        },
                    },
                    { $sort: { _id: 1 as 1 } }, // ✅ IMPORTANT: must be 1 | -1 (not number)
                ];

                const result = await SubOrder.aggregate([
                    {
                        $facet: {
                            today: pipelineForRange(startToday, endToday, { $hour: `$${dateField}` }) as PipelineStage[],
                            week: pipelineForRange(startWeek, endWeek, {
                                $dateDiff: { startDate: startWeek, endDate: `$${dateField}`, unit: "day" },
                            }) as PipelineStage[],
                            month: pipelineForRange(startMonth, endMonth, {
                                $subtract: [{ $dayOfMonth: `$${dateField}` }, 1],
                            }) as PipelineStage[],
                            year: pipelineForRange(startYear, endYear, {
                                $subtract: [{ $month: `$${dateField}` }, 1],
                            }) as PipelineStage[],

                            // ✅ ALL-TIME total revenue
                            total: [
                                { $match: { ...baseMatch } },
                                {
                                    $group: {
                                        _id: null,
                                        revenue: { $sum: "$total_amount" },
                                        orders: { $sum: 1 },
                                    },
                                },
                            ] as PipelineStage[],
                        },
                    } as PipelineStage.Facet,
                ]);

                const facet = result?.[0] || {
                    today: [],
                    week: [],
                    month: [],
                    year: [],
                    total: [],
                };

                const sumRevenue = (arr: any[]) => arr.reduce((sum, x) => sum + (x.revenue || 0), 0);

                // Fill missing slots with zero
                const fillTimeline = (slots: number, raw: any[], labelFn: (i: number) => any) => {
                    const timeline = Array.from({ length: slots }, (_, i) => ({
                        period: labelFn(i),
                        revenue: 0,
                        orders: 0,
                    }));

                    for (const row of raw) {
                        const idx = row._id;
                        if (idx >= 0 && idx < timeline.length) {
                            timeline[idx].revenue = row.revenue || 0;
                            timeline[idx].orders = row.orders || 0;
                        }
                    }
                    return timeline;
                };

                const todayTimeline = fillTimeline(24, facet.today, (i) => i);

                const weekTimeline = fillTimeline(7, facet.week, (i) => {
                    const d = new Date(startWeek);
                    d.setDate(d.getDate() + i);
                    return d.toISOString().slice(0, 10); // YYYY-MM-DD
                });

                const monthTimeline = fillTimeline(daysInThisMonth, facet.month, (i) => i + 1);
                const yearTimeline = fillTimeline(12, facet.year, (i) => i + 1);

                const todayRevenue = sumRevenue(facet.today);
                const weekRevenue = sumRevenue(facet.week);
                const monthRevenue = sumRevenue(facet.month);
                const yearRevenue = sumRevenue(facet.year);

                const totalRevenue = facet.total?.[0]?.revenue || 0;
                const totalOrders = facet.total?.[0]?.orders || 0;

                resolve({
                    summary: {
                        todayRevenue,
                        weekRevenue,
                        monthRevenue,
                        yearRevenue,
                        totalRevenue,
                        totalOrders,
                    },
                    timelines: {
                        today: todayTimeline,
                        week: weekTimeline,
                        month: monthTimeline,
                        year: yearTimeline,
                    },
                });
            } catch (err: any) {
                reject(err?.message || err);
            }
        });
    },


    getRevenueDetails: () => {
        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();

                // ✅ ONLY paid subscriptions
                const baseMatch = { paymentStatus: "paid" };

                // Use purchased_Date for analytics
                const dateField = "purchased_Date";

                // ---------- helpers ----------
                const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
                const addDays = (d: Date, days: number) => {
                    const x = new Date(d);
                    x.setDate(x.getDate() + days);
                    return x;
                };

                const sumRevenue = (arr: any[]) => arr.reduce((sum, x) => sum + (x.revenue || 0), 0);

                // ✅ Helper pipeline (typed)
                const pipelineForRange = (startDate: Date, endDate: Date, slotExpr: any): PipelineStage[] => [
                    { $match: { ...baseMatch, [dateField]: { $gte: startDate, $lt: endDate } } },
                    { $addFields: { slot: slotExpr } },
                    {
                        $group: {
                            _id: "$slot",
                            revenue: { $sum: "$total_amount" },
                            orders: { $sum: 1 },
                        },
                    },
                    { $sort: { _id: 1 as 1 } }, // ✅ must be 1 | -1
                ];

                // ✅ Total revenue pipeline (no slot needed)
                const totalForRange = (startDate: Date, endDate: Date): PipelineStage[] => [
                    { $match: { ...baseMatch, [dateField]: { $gte: startDate, $lt: endDate } } },
                    {
                        $group: {
                            _id: null,
                            revenue: { $sum: "$total_amount" },
                            orders: { $sum: 1 },
                        },
                    },
                ];

                // ---------- Date ranges: current ----------
                const startToday = startOfDay(now);
                const endToday = addDays(startToday, 1);

                const startWeek = addDays(startToday, -6); // last 7 days incl today
                const endWeek = endToday;

                const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

                const startYear = new Date(now.getFullYear(), 0, 1);
                const endYear = new Date(now.getFullYear() + 1, 0, 1);

                const daysInThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

                // ---------- Date ranges: previous ----------
                const startLastDay = addDays(startToday, -1);
                const endLastDay = startToday;

                const startLastWeek = addDays(startWeek, -7);
                const endLastWeek = startWeek;

                const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                const endLastMonth = startMonth;

                const startLastYear = new Date(now.getFullYear() - 1, 0, 1);
                const endLastYear = startYear;

                // ---------- Aggregate (all in one query) ----------
                const result = await SubOrder.aggregate([
                    {
                        $facet: {
                            // timelines (current)
                            today: pipelineForRange(startToday, endToday, { $hour: `$${dateField}` }),
                            week: pipelineForRange(startWeek, endWeek, {
                                $dateDiff: { startDate: startWeek, endDate: `$${dateField}`, unit: "day" },
                            }),
                            month: pipelineForRange(startMonth, endMonth, {
                                $subtract: [{ $dayOfMonth: `$${dateField}` }, 1],
                            }),
                            year: pipelineForRange(startYear, endYear, {
                                $subtract: [{ $month: `$${dateField}` }, 1],
                            }),

                            // totals (current)
                            todayTotal: totalForRange(startToday, endToday),
                            weekTotal: totalForRange(startWeek, endWeek),
                            monthTotal: totalForRange(startMonth, endMonth),
                            yearTotal: totalForRange(startYear, endYear),

                            // totals (previous)
                            lastDayTotal: totalForRange(startLastDay, endLastDay),
                            lastWeekTotal: totalForRange(startLastWeek, endLastWeek),
                            lastMonthTotal: totalForRange(startLastMonth, endLastMonth),
                            lastYearTotal: totalForRange(startLastYear, endLastYear),

                            // ✅ ALL-TIME total revenue
                            total: [
                                { $match: { ...baseMatch } },
                                {
                                    $group: {
                                        _id: null,
                                        revenue: { $sum: "$total_amount" },
                                        orders: { $sum: 1 },
                                    },
                                },
                            ] as PipelineStage[],
                        },
                    } as PipelineStage.Facet,
                ]);

                const facet = result?.[0] || {};

                // ---------- Fill timelines ----------
                const fillTimeline = (slots: number, raw: any[], labelFn: (i: number) => any) => {
                    const timeline = Array.from({ length: slots }, (_, i) => ({
                        period: labelFn(i),
                        revenue: 0,
                        orders: 0,
                    }));

                    for (const row of raw || []) {
                        const idx = row._id;
                        if (idx >= 0 && idx < timeline.length) {
                            timeline[idx].revenue = row.revenue || 0;
                            timeline[idx].orders = row.orders || 0;
                        }
                    }
                    return timeline;
                };

                const todayTimeline = fillTimeline(24, facet.today || [], (i) => i);

                const weekTimeline = fillTimeline(7, facet.week || [], (i) => {
                    const d = new Date(startWeek);
                    d.setDate(d.getDate() + i);
                    return d.toISOString().slice(0, 10);
                });

                const monthTimeline = fillTimeline(daysInThisMonth, facet.month || [], (i) => i + 1);
                const yearTimeline = fillTimeline(12, facet.year || [], (i) => i + 1);

                // ---------- Summary values (from totals facets) ----------
                const pickTotal = (key: string) => facet?.[key]?.[0]?.revenue || 0;
                const pickOrders = (key: string) => facet?.[key]?.[0]?.orders || 0;

                const todayRevenue = pickTotal("todayTotal");
                const lastDayRevenue = pickTotal("lastDayTotal");

                const weekRevenue = pickTotal("weekTotal");
                const lastWeekRevenue = pickTotal("lastWeekTotal");

                const monthRevenue = pickTotal("monthTotal");
                const lastMonthRevenue = pickTotal("lastMonthTotal");

                const yearRevenue = pickTotal("yearTotal");
                const lastYearRevenue = pickTotal("lastYearTotal");

                const totalRevenue = facet?.total?.[0]?.revenue || 0;
                const totalOrders = facet?.total?.[0]?.orders || 0;

                // Optional: growth %
                const growthPct = (current: number, previous: number) =>
                    previous > 0 ? Number((((current - previous) / previous) * 100).toFixed(2)) : null;

                resolve({
                    summary: {
                        todayRevenue,
                        lastDayRevenue,
                        todayGrowthPct: growthPct(todayRevenue, lastDayRevenue),

                        weekRevenue,
                        lastWeekRevenue,
                        weekGrowthPct: growthPct(weekRevenue, lastWeekRevenue),

                        monthRevenue,
                        lastMonthRevenue,
                        monthGrowthPct: growthPct(monthRevenue, lastMonthRevenue),

                        yearRevenue,
                        lastYearRevenue,
                        yearGrowthPct: growthPct(yearRevenue, lastYearRevenue),

                        totalRevenue,
                        totalOrders,
                    },
                    timelines: {
                        today: todayTimeline,
                        week: weekTimeline,
                        month: monthTimeline,
                        year: yearTimeline,
                    },
                });
            } catch (err: any) {
                reject(err?.message || err);
            }
        });
    },



    // get revenue data for graphical display

    getRevenuedataGraphical: (filter: string) => {


        return new Promise(async (resolve, reject) => {


            try {


                const now = new Date();
                let groupId: any;
                let startDate: Date;

                switch (filter) {
                    case 'day':
                        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                        groupId = { hour: { $hour: "$createdAt" } };
                        break;

                    case 'week':
                        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 28);
                        groupId = { week: { $week: "$createdAt" } };
                        break;

                    case 'month':
                        startDate = new Date(now.getFullYear(), 0, 1); // Jan 1st
                        groupId = { month: { $month: "$createdAt" } };
                        break;

                    case 'year':
                        startDate = new Date(now.getFullYear() - 4, 0, 1); // Last 5 years
                        groupId = { year: { $year: "$createdAt" } };
                        break;

                    default:
                        startDate = new Date(now.getFullYear(), 0, 1);
                        groupId = { month: { $month: "$createdAt" } };
                }


                let result = []


                result = await SubOrder.aggregate([
                    {
                        $match: {

                            paymentStatus: "paid",
                            createdAt: { $gte: startDate }
                        }
                    },
                    {
                        $group: {
                            _id: groupId,
                            totalRevenue: { $sum: "$total_amount" }
                        }
                    },
                    { $sort: { "_id": 1 } }
                ]);



                if (result.length === 0) {

                    resolve(result)
                    return;
                }


                let formattedResult: number[] = [];

                switch (filter) {
                    case 'day':
                        formattedResult = Array(24).fill(0);
                        result.forEach(item => { formattedResult[item._id.hour] = item.totalRevenue; });
                        break;
                    case 'week':
                        formattedResult = Array(4).fill(0);
                        const currentWeek = Math.ceil(((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)));
                        result.forEach(item => {
                            const idx = (item._id.week - currentWeek + 4) % 4;
                            formattedResult[idx] = item.totalRevenue;
                        });
                        break;
                    case 'month':
                        formattedResult = Array(12).fill(0);
                        result.forEach(item => { formattedResult[item._id.month - 1] = item.totalRevenue; });
                        break;
                    case 'year':
                        formattedResult = Array(5).fill(0);
                        result.forEach(item => { formattedResult[item._id.year - startDate.getFullYear()] = item.totalRevenue; });
                        break;
                }

                resolve(formattedResult);


            } catch (error: any) {

                reject(error.message)
            }

        })
    },

    // get revenue data for role based filter


    getSubScriptionCountDataByRoleOld: (role: string) => {
        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();
                const startOf12MonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
                const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

                const pipeline: any[] = [
                    // ✅ only paid orders
                    { $match: { paymentStatus: "paid" } },

                    // join plan
                    {
                        $lookup: {
                            from: "subscriptionplans", // ⚠️ confirm actual collection name
                            localField: "planId",
                            foreignField: "_id",
                            as: "plan",
                        },
                    },
                    { $unwind: "$plan" },

                    // filter by role from plan table
                    { $match: { "plan.role": role } },

                    {
                        $facet: {
                            // 1) plan wise totals (listing)
                            planWise: [
                                {
                                    $group: {
                                        _id: "$planId",
                                        planName: { $first: "$plan.plan" },
                                        role: { $first: "$plan.role" },
                                        priceMonthly: { $first: "$plan.price_monthly" },

                                        totalSubscriptions: { $sum: 1 },
                                        totalRevenue: { $sum: "$total_amount" },

                                        monthlyCount: {
                                            $sum: { $cond: [{ $eq: ["$durationType", "monthly"] }, 1, 0] },
                                        },
                                        yearlyCount: {
                                            $sum: { $cond: [{ $eq: ["$durationType", "yearly"] }, 1, 0] },
                                        },
                                    },
                                },
                                { $sort: { totalSubscriptions: -1 } },
                            ],

                            // 2) month-wise totals (last 12 months)
                            monthWise: [
                                {
                                    $match: {
                                        purchased_Date: { $gte: startOf12MonthsAgo, $lt: startOfNextMonth },
                                    },
                                },
                                {
                                    $addFields: {
                                        ym: { $dateToString: { format: "%Y-%m", date: "$purchased_Date" } },
                                    },
                                },
                                {
                                    $group: {
                                        _id: "$ym",
                                        count: { $sum: 1 },
                                        revenue: { $sum: "$total_amount" },
                                    },
                                },
                                { $sort: { _id: 1 } },
                            ],
                        },
                    },
                ];

                // ✅ Fix: pass `any[]` pipeline (avoid FacetPipelineStage TS error)
                const result = await SubOrder.aggregate(pipeline);

                const facet = result?.[0] || { planWise: [], monthWise: [] };

                const totalIn12Months = facet.monthWise.reduce(
                    (s: number, x: any) => s + (x.count || 0),
                    0
                );
                const avgSubscriptionsPerMonth = Number((totalIn12Months / 12).toFixed(2));

                resolve({
                    role,
                    summary: {
                        totalSubscriptionsAllPlans: facet.planWise.reduce(
                            (s: number, x: any) => s + (x.totalSubscriptions || 0),
                            0
                        ),
                        totalRevenueAllPlans: facet.planWise.reduce(
                            (s: number, x: any) => s + (x.totalRevenue || 0),
                            0
                        ),
                        avgSubscriptionsPerMonth,
                        window: {
                            start: startOf12MonthsAgo,
                            end: startOfNextMonth,
                            months: 12,
                        },
                    },
                    plans: facet.planWise,      // ✅ listing
                    monthWise: facet.monthWise, // ✅ listing (optional)
                });
            } catch (error: any) {
                reject(error?.message || error);
            }
        });
    },



    getSubScriptionCountDataByRole: (role: string) => {
        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();
                const startOf12MonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
                const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

                const pipeline: any[] = [
                    { $match: { role } }, // plans by role

                    {
                        $lookup: {
                            from: "suborders", // ✅ your orders collection name (IMPORTANT)
                            let: { pid: "$_id" },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: { $eq: ["$planId", "$$pid"] },
                                        paymentStatus: "paid",
                                    },
                                },
                            ],
                            as: "orders",
                        },
                    },

                    {
                        $addFields: {
                            totalSubscriptions: { $size: "$orders" },
                            totalRevenue: { $sum: "$orders.total_amount" },
                            monthlyCount: {
                                $size: {
                                    $filter: {
                                        input: "$orders",
                                        as: "o",
                                        cond: { $eq: ["$$o.durationType", "monthly"] },
                                    },
                                },
                            },
                            yearlyCount: {
                                $size: {
                                    $filter: {
                                        input: "$orders",
                                        as: "o",
                                        cond: { $eq: ["$$o.durationType", "yearly"] },
                                    },
                                },
                            },
                        },
                    },

                    {
                        $project: {
                            _id: 1,
                            planName: "$plan",
                            role: 1,
                            priceMonthly: "$price_monthly",
                            totalSubscriptions: 1,
                            totalRevenue: 1,
                            monthlyCount: 1,
                            yearlyCount: 1,
                        },
                    },

                    { $sort: { totalSubscriptions: -1 } },
                ];

                // run planWise (always returns plans for role, with zeros)
                const plans = await SubscriptionPlan.aggregate(pipeline);

                // monthWise (can be empty; we can fill 12 months with zeros)
                const monthWiseRaw = await SubOrder.aggregate([
                    { $match: { paymentStatus: "paid" } },
                    {
                        $lookup: {
                            from: "subscriptionplans",
                            localField: "planId",
                            foreignField: "_id",
                            as: "plan",
                        },
                    },
                    { $unwind: "$plan" },
                    { $match: { "plan.role": role } },
                    { $match: { purchased_Date: { $gte: startOf12MonthsAgo, $lt: startOfNextMonth } } },
                    { $addFields: { ym: { $dateToString: { format: "%Y-%m", date: "$purchased_Date" } } } },
                    { $group: { _id: "$ym", count: { $sum: 1 }, revenue: { $sum: "$total_amount" } } },
                    { $sort: { _id: 1 } },
                ]);

                const totalIn12Months = monthWiseRaw.reduce((s: number, x: any) => s + (x.count || 0), 0);
                const avgSubscriptionsPerMonth = Number((totalIn12Months / 12).toFixed(2));

                resolve({
                    role,
                    summary: {
                        totalSubscriptionsAllPlans: plans.reduce((s: number, x: any) => s + (x.totalSubscriptions || 0), 0),
                        totalRevenueAllPlans: plans.reduce((s: number, x: any) => s + (x.totalRevenue || 0), 0),
                        avgSubscriptionsPerMonth,
                        window: { start: startOf12MonthsAgo, end: startOfNextMonth, months: 12 },
                    },
                    plans,             // ✅ will NOT be empty if plans exist for role
                    monthWise: monthWiseRaw,
                });
            } catch (error: any) {
                reject(error?.message || error);
            }
        });
    },



    // // get revenue data for graphical display role based filter


    // getRevenuedataGraphicalByRoleOld: (filter: string, role: string) => {


    //     return new Promise(async (resolve, reject) => {


    //         try {


    //             const now = new Date();
    //             let groupId: any;
    //             let startDate: Date;

    //             switch (filter) {
    //                 case 'day':
    //                     startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    //                     groupId = { hour: { $hour: "$createdAt" } };
    //                     break;

    //                 case 'week':
    //                     startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 28);
    //                     groupId = { week: { $week: "$createdAt" } };
    //                     break;

    //                 case 'month':
    //                     startDate = new Date(now.getFullYear(), 0, 1); // Jan 1st
    //                     groupId = { month: { $month: "$createdAt" } };
    //                     break;

    //                 case 'year':
    //                     startDate = new Date(now.getFullYear() - 4, 0, 1); // Last 5 years
    //                     groupId = { year: { $year: "$createdAt" } };
    //                     break;

    //                 default:
    //                     startDate = new Date(now.getFullYear(), 0, 1);
    //                     groupId = { month: { $month: "$createdAt" } };
    //             }


    //             let result = []


    //             result = await SubOrder.aggregate([
    //                 {
    //                     $lookup: {
    //                         from: "subscriptionPlan",
    //                         foreignField: "_id",
    //                         localField: "planId",
    //                         as: "planDetails"
    //                     }
    //                 },
    //                 {
    //                     $unwind: "$planDetails"
    //                 },


    //                 {
    //                     $match: {

    //                         paymentStatus: "paid",
    //                         "$planDetails.role": role,
    //                         createdAt: { $gte: startDate }
    //                     }
    //                 },
    //                 {
    //                     $group: {
    //                         _id: groupId,
    //                         totalRevenue: { $sum: "$total_amount" }
    //                     }
    //                 },
    //                 { $sort: { "_id": 1 } }
    //             ]);



    //             if (result.length === 0) {

    //                 resolve(result)
    //                 return;
    //             }


    //             let formattedResult: number[] = [];

    //             switch (filter) {
    //                 case 'day':
    //                     formattedResult = Array(24).fill(0);
    //                     result.forEach(item => { formattedResult[item._id.hour] = item.totalRevenue; });
    //                     break;
    //                 case 'week':
    //                     formattedResult = Array(4).fill(0);
    //                     const currentWeek = Math.ceil(((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)));
    //                     result.forEach(item => {
    //                         const idx = (item._id.week - currentWeek + 4) % 4;
    //                         formattedResult[idx] = item.totalRevenue;
    //                     });
    //                     break;
    //                 case 'month':
    //                     formattedResult = Array(12).fill(0);
    //                     result.forEach(item => { formattedResult[item._id.month - 1] = item.totalRevenue; });
    //                     break;
    //                 case 'year':
    //                     formattedResult = Array(5).fill(0);
    //                     result.forEach(item => { formattedResult[item._id.year - startDate.getFullYear()] = item.totalRevenue; });
    //                     break;
    //             }

    //             resolve(formattedResult);


    //         } catch (error: any) {

    //             reject(error.message)
    //         }

    //     })
    // },




    getRevenuedataGraphicalByRole: (
        role: any,
        filter: any,
        duration: any
    ) => {

        return new Promise(async (resolve, reject) => {
            try {
                const now = new Date();
                const dateField = "purchased_Date";

                const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
                const addDays = (d: Date, days: number) => {
                    const x = new Date(d);
                    x.setDate(x.getDate() + days);
                    return x;
                };

                // ✅ duration filter only (NO paymentStatus match)
                const orderMatch: any = {};
                if (duration !== "all") orderMatch.durationType = duration;

                // ---------------- configure timeline by filter ----------------
                let startDate!: Date;
                let endDate!: Date;
                let prevStartDate!: Date;
                let prevEndDate!: Date;

                let totalSlots = 0;
                let slotExpr: any;
                let periodValue: (slotIndex: number) => number = (i) => i;

                if (filter === "day") {
                    startDate = startOfDay(now);
                    endDate = addDays(startDate, 1);

                    prevStartDate = addDays(startDate, -1);
                    prevEndDate = startDate;

                    totalSlots = 24;
                    slotExpr = { $hour: `$${dateField}` };
                    periodValue = (i) => i; // 0..23
                } else if (filter === "week") {
                    endDate = addDays(startOfDay(now), 1);
                    startDate = addDays(endDate, -28);

                    prevEndDate = startDate;
                    prevStartDate = addDays(prevEndDate, -28);

                    totalSlots = 4;
                    slotExpr = {
                        $floor: {
                            $divide: [{ $dateDiff: { startDate, endDate: `$${dateField}`, unit: "day" } }, 7],
                        },
                    };
                    periodValue = (i) => i + 1; // 1..4
                } else if (filter === "month") {
                    const y = now.getFullYear();

                    startDate = new Date(y, 0, 1);
                    endDate = new Date(y + 1, 0, 1);

                    prevStartDate = new Date(y - 1, 0, 1);
                    prevEndDate = new Date(y, 0, 1);

                    totalSlots = 12;
                    slotExpr = { $subtract: [{ $month: `$${dateField}` }, 1] }; // 0..11
                    periodValue = (i) => i + 1; // 1..12
                } else {
                    const y = now.getFullYear();

                    startDate = new Date(y - 4, 0, 1);
                    endDate = new Date(y + 1, 0, 1);

                    prevStartDate = new Date(y - 9, 0, 1);
                    prevEndDate = new Date(y - 4, 0, 1);

                    totalSlots = 5;
                    slotExpr = { $subtract: [{ $year: `$${dateField}` }, y - 4] }; // 0..4
                    periodValue = (i) => y - 4 + i; // YYYY
                }

                // ✅ 1) Get all plans for this role (so we always return keys)
                const plans = await SubscriptionPlan.find({ role }).select("plan").lean();
                const planKeys = plans.map((p: any) =>
                    String(p.plan || "")
                        .toLowerCase()
                        .replace(/\s+/g, "_")
                );

                // if no plans, return empty timeline safely
                if (planKeys.length === 0) {
                    return resolve({
                        summary: { thisPeriod: 0, lastPeriod: 0, totalCount: 0 },
                        timeline: Array.from({ length: totalSlots }, (_, i) => ({ period: periodValue(i), total: 0 })),
                    });
                }

                // ✅ 2) Aggregate orders for role plans (no paymentStatus filter)
                const pipeline: any[] = [
                    {
                        $lookup: {
                            from: "subscriptionplans", // ⚠️ confirm collection name
                            localField: "planId",
                            foreignField: "_id",
                            as: "plan",
                        },
                    },
                    { $unwind: "$plan" },
                    { $match: { "plan.role": role } },

                    {
                        $addFields: {
                            slot: slotExpr,
                            planKey: {
                                $replaceAll: {
                                    input: { $toLower: { $toString: "$plan.plan" } },
                                    find: " ",
                                    replacement: "_",
                                },
                            },
                        },
                    },

                    // duration filter
                    { $match: orderMatch },

                    {
                        $facet: {
                            thisPeriod: [
                                { $match: { [dateField]: { $gte: startDate, $lt: endDate } } },
                                { $group: { _id: null, count: { $sum: 1 } } },
                            ],
                            lastPeriod: [
                                { $match: { [dateField]: { $gte: prevStartDate, $lt: prevEndDate } } },
                                { $group: { _id: null, count: { $sum: 1 } } },
                            ],
                            totalCount: [{ $group: { _id: null, count: { $sum: 1 } } }],

                            timelineRaw: [
                                { $match: { [dateField]: { $gte: startDate, $lt: endDate } } },
                                { $group: { _id: { slot: "$slot", plan: "$planKey" }, count: { $sum: 1 } } },
                                { $group: { _id: "$_id.slot", kv: { $push: { k: "$_id.plan", v: "$count" } } } },
                                { $addFields: { plansObj: { $arrayToObject: "$kv" } } },
                                { $project: { _id: 0, slot: "$_id", plansObj: 1 } },
                                { $sort: { slot: 1 } },
                            ],
                        },
                    },
                ];

                const agg = await SubOrder.aggregate(pipeline);
                const facet = agg?.[0] || {};

                const pickCount = (k: string) => facet?.[k]?.[0]?.count || 0;

                // ✅ 3) Build zero-filled timeline with ALL plan keys always
                const timeline: any[] = Array.from({ length: totalSlots }, (_, i) => {
                    const row: any = { period: periodValue(i) };
                    for (const k of planKeys) row[k] = 0;
                    row.total = 0;
                    return row;
                });

                for (const r of facet.timelineRaw || []) {
                    const idx = r.slot;
                    if (idx >= 0 && idx < timeline.length) {
                        const obj = r.plansObj || {};
                        for (const [k, v] of Object.entries(obj)) {
                            if (k in timeline[idx]) timeline[idx][k] = v;
                        }
                    }
                }

                for (const row of timeline) {
                    let t = 0;
                    for (const k of planKeys) t += Number(row[k] || 0);
                    row.total = t;
                }

                resolve({
                    summary: {
                        thisPeriod: pickCount("thisPeriod"),
                        lastPeriod: pickCount("lastPeriod"),
                        totalCount: pickCount("totalCount"),
                    },
                    timeline,
                });
            } catch (err: any) {
                reject(err?.message || err);
            }
        });
    },







    // get revenue data by this month. role based filter

    getRevenuedatabymonthByRole: (role: string) => {


        return new Promise(async (resolve, reject) => {

            try {



                function getDateRanges() {
                    const now = new Date();


                    // This month
                    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

                    // Last month
                    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);


                    return {

                        thisMonth: [monthStart, monthEnd],
                        lastMonth: [lastMonthStart, lastMonthEnd],

                    };
                }

                async function getRevenueForRange(start: Date, end: Date) {



                    const result = await SubOrder.aggregate([

                        {
                            $lookup: {
                                from: "subscriptionPlan",
                                foreignField: "_id",
                                localField: "planId",
                                as: "planDetails"
                            }
                        },
                        {
                            $unwind: "$planDetails"
                        },
                        {
                            $match: {
                                paymentStatus: "paid",
                                "$planDetails.role": role,
                                purchased_Date: { $gte: start, $lte: end }
                            }
                        },
                        {
                            $group: {
                                _id: null,
                                totalRevenue: { $sum: "$total_amount" }
                            }
                        }
                    ]);

                    return result.length > 0 ? result[0].totalRevenue : 0;
                }

                const ranges: any = getDateRanges();

                const [
                    totalRevenue,

                    thisMonth,
                    lastMonth,

                ] = await Promise.all([
                    // All time
                    SubOrder.aggregate([

                        {
                            $lookup: {
                                from: "subscriptionPlan",
                                foreignField: "_id",
                                localField: "planId",
                                as: "planDetails"
                            }
                        },
                        {
                            $unwind: "$planDetails"
                        },

                        { $match: { paymentStatus: "paid", "$planDetails.role": role } },
                        { $group: { _id: null, totalRevenue: { $sum: "$total_amount" } } }
                    ]).then(r => (r[0]?.totalRevenue ?? 0)),


                    getRevenueForRange(ranges.thisMonth[0], ranges.thisMonth[1]),
                    getRevenueForRange(ranges.lastMonth[0], ranges.lastMonth[1]),

                ]);

                resolve({
                    revenue: {
                        total: totalRevenue,

                        thisMonth,
                        lastMonth,

                    }
                });

            } catch (error: any) {

                reject(error.message)
            }
        })


    }







}
