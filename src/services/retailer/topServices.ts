import mongoose, { mongo } from 'mongoose';
import { Order } from '../../models/order';
import { User } from '../../models/user';
import { StockStatus, USER_ROLES } from '../../utils/constants';
import { resolve } from 'path';
import { ProductStockVender } from '../../models/product';
import { GetallArrgu } from '../../types/product';
import { Warehouse } from '../../models/warehouse';
import { VendorEmployee } from '../../models/vendorEmployee';

export const topServiceByRetailer = {



  getVendors: (limit = 10, sort: any, search: any, location: string[]) => {
    return new Promise(async (resolve, reject) => {
      try {
        const sortDir = sort === "low" ? 1 : -1; // highy / low

        const pipeline: any[] = [
          // ✅ Start from users (vendors)
          {
            $match: {
              role: USER_ROLES.VENDER, // change if your role key differs
              isAccount_deleted: { $ne: true }, // optional
            },
          },

          // KYC
          {
            $lookup: {
              from: "kycs",
              localField: "_id",
              foreignField: "createdBy",
              as: "kycInfo",
            },
          },
          { $unwind: { path: "$kycInfo", preserveNullAndEmptyArrays: true } },
        ];

        // 🔍 Search from KYC fields
        if (search && String(search).trim()) {
          const q = String(search).trim();
          pipeline.push({
            $match: {
              $or: [
                { "kycInfo.business_name": { $regex: q, $options: "i" } },
                { "kycInfo.location": { $regex: q, $options: "i" } },
                { "kycInfo.shop_location": { $regex: q, $options: "i" } },

              ],
            },
          });
        }

        // Orders stats per vendor (vendors with no orders will get 0)
        pipeline.push(
          {
            $lookup: {
              from: "orders",
              let: { vid: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: { $eq: ["$vendorId", "$$vid"] },
                    // isDelated: { $ne: true }, // optional (if you have this field)
                    status: { $nin: ["cancelled", "deleted", "rejected"] },
                  },
                },
                {
                  $group: {
                    _id: "$vendorId",
                    totalOrders: { $sum: 1 },
                    totalQuantity: { $sum: "$quantity" },
                    totalAmount: { $sum: "$totalPrice" },
                  },
                },
              ],
              as: "orderStats",
            },
          },
          { $unwind: { path: "$orderStats", preserveNullAndEmptyArrays: true } },

          // ✅ Sort vendors by totalAmount (0 for no orders)
          {
            $sort: {
              "orderStats.totalAmount": sortDir,
            },
          },

          // Response shape
          {
            $project: {
              _id: 0,
              vendorId: "$_id",
              vendor: "$$ROOT",
              kycInfo: 1,
              totalOrders: { $ifNull: ["$orderStats.totalOrders", 0] },
              totalQuantity: { $ifNull: ["$orderStats.totalQuantity", 0] },
              totalAmount: { $ifNull: ["$orderStats.totalAmount", 0] },
            },
          },

          { $limit: Number(limit) || 10 }
        );

        if (Array.isArray(location) && location.length) {
          const locs = location
            .map(x => String(x).trim())
            .filter(Boolean);

          if (locs.length) {
            pipeline.push({
              $match: {
                "kycInfo.shop_location": {
                  $in: locs.map(l => new RegExp(l, "i")),
                },
              },
            });
          }
        }

        const result = await User.aggregate(pipeline);
        resolve(result);
      } catch (error: any) {
        reject(error?.message || error);
      }
    });
  },

  getVendorsId: async (id: any) => {
    try {
      const vendorId = new mongoose.Types.ObjectId(id);

      const result = await User.aggregate([
        { $match: { _id: vendorId } },

        // KYC
        {
          $lookup: {
            from: "kycs",
            localField: "_id",
            foreignField: "createdBy",
            as: "kycInfo",
          },
        },
        { $unwind: { path: "$kycInfo", preserveNullAndEmptyArrays: true } },

        // Warehouses created by this vendor
        {
          $lookup: {
            from: "warehouses", // ✅ collection name (must match your Warehouse model collection)
            localField: "_id",
            foreignField: "vendorId",
            as: "warehouses",
          },
        },

        // Orders stats for this vendor
        {
          $lookup: {
            from: "orders",
            let: { vid: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$vendorId", "$$vid"] },
                  isDelated: { $ne: true },
                  status: { $nin: ["cancelled", "deleted", "rejected"] },
                },
              },
              {
                $group: {
                  _id: "$vendorId",
                  totalOrders: { $sum: 1 },
                  totalQuantity: { $sum: "$quantity" },
                  totalAmount: { $sum: "$totalPrice" },
                },
              },
            ],
            as: "orderStats",
          },
        },
        { $unwind: { path: "$orderStats", preserveNullAndEmptyArrays: true } },

        // Final response
        {
          $project: {
            _id: 0,
            vendorId: "$_id",
            vendor: "$$ROOT", // full user doc (includes kycInfo/orderStats/warehouses too)
            kycInfo: 1,
            warehouses: 1,
            totalOrders: { $ifNull: ["$orderStats.totalOrders", 0] },
            totalQuantity: { $ifNull: ["$orderStats.totalQuantity", 0] },
            totalAmount: { $ifNull: ["$orderStats.totalAmount", 0] },
          },
        },
      ]);

      return result?.[0] || null;
    } catch (error: any) {
      throw new Error(error?.message || error);
    }
  },

  getVendorsAllProducts: (id: any, { search, page, limit, filter }: GetallArrgu) => {

    return new Promise(async (resolve, reject) => {

      try {


        let query: any = { requestedBy: new mongoose.Types.ObjectId(id), status: StockStatus.AVAILABLE, isSuspend: false };



        const pipeline: any[] = [
          { $match: query },

          // ================= PRODUCT LOOKUP =================
          {
            $lookup: {
              from: "products",
              let: { productId: "$productId" },
              pipeline: [
                {
                  $match: {
                    $expr: { $eq: ["$_id", "$$productId"] },
                    isSuspend: false
                  }
                }
              ],
              as: "productDetails"
            }
          },
          { $unwind: "$productDetails" },

          // ================= BRAND LOOKUP =================
          {
            $lookup: {
              from: "brands",
              localField: "productDetails.brand",
              foreignField: "_id",
              as: "brandDetails"
            }
          },
          { $unwind: "$brandDetails" },

          // ================= ORIGIN LOOKUP =================
          {
            $lookup: {
              from: "attributes",
              let: { originId: "$productDetails.origin" },
              pipeline: [
                { $unwind: "$origin" },
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$origin._id", "$$originId"] },
                        { $eq: ["$origin.status", true] }
                      ]
                    }
                  }
                },
                { $project: { _id: 0, origin: 1 } }
              ],
              as: "originDetails"
            }
          },

          // ================= YEAR LOOKUP =================
          {
            $lookup: {
              from: "attributes",
              let: { yearId: "$productDetails.yearOfManufacturer" },
              pipeline: [
                { $unwind: "$yearOfManufacturer" },
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$yearOfManufacturer._id", "$$yearId"] },
                        { $eq: ["$yearOfManufacturer.status", true] }
                      ]
                    }
                  }
                },
                { $project: { _id: 0, yearOfManufacturer: 1 } }
              ],
              as: "yearOfManufacturerDetails"
            }
          },

          { $unwind: "$originDetails" },
          { $unwind: "$yearOfManufacturerDetails" },

          // ================= VENDOR LOOKUP =================
          {
            $lookup: {
              from: "kycs",
              localField: "requestedBy",
              foreignField: "createdBy",
              as: "vendorDetails"
            }
          },
          { $unwind: "$vendorDetails" },

          // ================= KYC LOOKUP =================
          {
            $lookup: {
              from: "kycs",
              let: { vendorId: "$vendorDetails._id" },
              pipeline: [
                {
                  $match: {
                    $expr: { $eq: ["$_id", "$$vendorId"] }
                  }
                },
                {
                  $project: {
                    _id: 0,
                    // shop_location: 1,
                    // shop_name: 1,
                    // shop_photo_logo: 1,
                    // city: 1,
                    // post: 1,
                    // shop_address: 1
                  }
                }
              ],
              as: "kycDetails"
            }
          },
          { $unwind: { path: "$kycDetails", preserveNullAndEmptyArrays: true } },

          // ================= WAREHOUSE UNWIND =================
          {
            $unwind: "$availableWarehouses"
          },

          // ================= WAREHOUSE LOOKUP =================
          {
            $lookup: {
              from: "warehouses",
              localField: "availableWarehouses.warehouseId",
              foreignField: "_id",
              as: "warehouseDetails"
            }
          },
          {
            $unwind: {
              path: "$warehouseDetails",
              preserveNullAndEmptyArrays: true
            }
          },

          // ================= WAREHOUSE FILTER =================
          {
            $match: {
              "warehouseDetails.issuspended": { $ne: true }
            }
          },

          // ================= OFFER LOOKUP =================
          {
            $lookup: {
              from: "offers",
              localField: "ProductOffer",
              foreignField: "_id",
              as: "productOfferDetails"
            }
          },
          {
            $unwind: {
              path: "$productOfferDetails",
              preserveNullAndEmptyArrays: true
            }
          },

          // ================= FIX: BUILD WAREHOUSE OBJECT =================
          {
            $addFields: {
              availableWarehouse: {
                warehouseId: "$availableWarehouses.warehouseId",
                stock: "$availableWarehouses.stock",
                status: "$availableWarehouses.status",
                warehouseDetails: "$warehouseDetails"
              }
            }
          },

          // ================= FIX: GROUP BACK =================
          {
            $group: {
              _id: "$_id",

              productId: { $first: "$productId" },
              requestedBy: { $first: "$requestedBy" },

              stock: { $first: "$stock" },
              location: { $first: "$location" },
              price_normal_customer: { $first: "$price_normal_customer" },
              price_loyal_customer: { $first: "$price_loyal_customer" },
              soldCount: { $first: "$soldCount" },

              warranty_type: { $first: "$warranty_type" },
              warrantyPeriod: { $first: "$warrantyPeriod" },
              description: { $first: "$description" },

              status: { $first: "$status" },
              isSuspend: { $first: "$isSuspend" },
              hidePrice: { $first: "$hidePrice" },
              ProductOffer: { $first: "$ProductOffer" },

              productDetails: { $first: "$productDetails" },
              brandDetails: { $first: "$brandDetails" },
              originDetails: { $first: "$originDetails" },
              yearOfManufacturerDetails: { $first: "$yearOfManufacturerDetails" },
              vendorDetails: { $first: "$vendorDetails" },
              kycDetails: { $first: "$kycDetails" },
              productOfferDetails: { $first: "$productOfferDetails" },

              availableWarehouses: {
                $push: "$availableWarehouse"
              }
            }
          },

          // ================= CLEAN NULL WAREHOUSES =================
          {
            $project: {
              availableWarehouses: {
                $filter: {
                  input: "$availableWarehouses",
                  as: "wh",
                  cond: { $ne: ["$$wh.warehouseId", null] }
                }
              },
              productId: 1,
              requestedBy: 1,
              stock: 1,
              location: 1,
              price_normal_customer: 1,
              price_loyal_customer: 1,
              soldCount: 1,
              warranty_type: 1,
              warrantyPeriod: 1,
              description: 1,
              status: 1,
              isSuspend: 1,
              hidePrice: 1,
              ProductOffer: 1,
              productDetails: 1,
              brandDetails: 1,
              originDetails: 1,
              yearOfManufacturerDetails: 1,
              vendorDetails: 1,
              kycDetails: 1,
              productOfferDetails: 1
            }
          }
        ];

        if (search) {
          pipeline.push({
            $match: {
              "productDetails.productName": { $regex: search, $options: "i" }
            }
          });

        }


        if (filter?.brands && filter?.brands?.length > 0) {

          const objectIds = filter.brands.map((id: string) => new mongoose.Types.ObjectId(id))
          pipeline.push({
            $match: {
              "productDetails.brand": { $in: objectIds }
            }
          });
        }

        if (filter?.years && filter?.years?.length > 0) {

          const objectIds = filter.years.map((id: string) => new mongoose.Types.ObjectId(id))
          pipeline.push({
            $match: {
              "productDetails.yearOfManufacturer": { $in: objectIds }
            }
          });
        }

        if (filter?.location && filter?.location?.length > 0) {

          pipeline.push({
            $match: {
              "kycDetails.shop_location": { $in: filter?.location }
            }
          })
        }


        if (filter?.lowToHigh) {
          pipeline.push({ $sort: { price: 1 } });

        }

        if (filter?.highToLow) {
          pipeline.push({ $sort: { price: -1 } });

        }

        if (filter?.lastUpdated) {

          pipeline.push({ $sort: { updatedAt: -1 } });
        }

        if (filter?.bestselling) {

          pipeline.push({ $sort: { soldCount: -1, createdAt: -1 } });
        }





        // const skip = (page - 1) * limit;

        const stockResult = ProductStockVender.aggregate([

          ...pipeline,
          {
            $sort: {
              "productDetails.priority": -1,
              "brandDetails.priority": -1,
              "originDetails.origin.priority": -1,
              "yearOfManufacturerDetails.yearOfManufacturer.priority": -1,
              createdAt: -1
            }
          },
          // { $skip: skip },
          { $limit: limit }

        ])






        const countPromise = ProductStockVender.aggregate([
          ...pipeline,
          { $count: "total" }
        ]);


        const [stocks, countResult] = await Promise.all([stockResult, countPromise]);
        const total = countResult[0]?.total || 0;

        resolve({
          result: stocks,
          total,
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          message: "Products fetched successfully",
        });




      } catch (error: any) {
        console.log(error)

        console.log(error.message)
        reject(error.message)
      }
    })
  },


  getVendorAllWarehouse: (id: any, data: GetallArrgu) => {


    return new Promise(async (resolve, reject) => {

      try {

        const query: any = { vendorId: new mongoose.Types.ObjectId(id), issuspended: false };
        const skip = (data.page - 1) * data.limit;

        if (data.search) {
          query.$or = [
            { shop_name: { $regex: data.search, $options: "i" } },
            { location: { $regex: data.search, $options: "i" } },
          ];
        }

        // if (data.status && data.status !== "all") {
        //   query.issuspended = data.status === "active" ? false : true;
        // }

        const warehouseAgg = await Warehouse.aggregate([
          { $match: query },
          { $sort: { createdAt: -1 } },
          { $skip: skip },
          { $limit: data.limit },

          //  join product stocks by warehouseId inside availableWarehouses
          {
            $lookup: {
              from: "productstocksvenders",
              let: { wid: "$_id" },
              pipeline: [
                { $unwind: "$availableWarehouses" },
                {
                  $match: {
                    $expr: { $eq: ["$availableWarehouses.warehouseId", "$$wid"] },
                  },
                },

                // (optional) if you only want active warehouse stock rows
                // { $match: { "availableWarehouses.status": true } },

                // add Product details (optional but usually required)
                {
                  $lookup: {
                    from: "products",        // confirm your Product collection name
                    localField: "productId",
                    foreignField: "_id",
                    as: "product",
                  },
                },
                { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },

                // return only fields you want
                {
                  $project: {
                    _id: 1,
                    productId: 1,
                    product: 1,
                    stockAtWarehouse: "$availableWarehouses.stock",
                    warehouseStatus: "$availableWarehouses.status",
                    price_normal_customer: 1,
                    price_loyal_customer: 1,
                    status: 1,
                    isSuspend: 1,
                    soldCount: 1,
                    createdAt: 1,
                  },
                },
              ],
              as: "products",
            },
          },

          // (optional) product count per warehouse
          { $addFields: { productsCount: { $size: "$products" } } },
        ]);

        const total = await Warehouse.countDocuments(query);

        resolve({
          result: warehouseAgg,
          total,
          currentPage: data.page,
          totalPages: Math.ceil(total / data.limit),
          message: "Warehouse fetched successfully",
        })


      } catch (error: any) {

        reject(error.message)

      }
    })
  },



  getVendorExperts: (vendorId: any, { search = "", page = 1, limit = 10, filter }: GetallArrgu) => {
    return new Promise(async (resolve, reject) => {
      try {
        const vId = new mongoose.Types.ObjectId(vendorId);
        const skip = (Number(page) - 1) * Number(limit);
        const q = String(search).trim();

        // common search for both collections
        const searchMatch =
          q.length > 0
            ? {
              $or: [
                { userName: { $regex: q, $options: "i" } },
                { email: { $regex: q, $options: "i" } },
                { phoneNumber: { $regex: q, $options: "i" } },
              ],
            }
            : {};

        // 1) Users: ONLY sales_executive
        const userMatch: any = {
          role: "sales_executive",
          salesAgentOwner: vId,
          isAccount_deleted: false,
          isSuspend: false,
          ...searchMatch,
        };

        // 2) Vendor employees for this vendor
        const employeeMatch: any = {
          vendorId: vId,
          isSuspend: false,
          ...searchMatch,
        };

        // if (filter?.isSuspend !== undefined) {
        //   userMatch.isSuspend = filter.isSuspend;
        //   employeeMatch.isSuspend = filter.isSuspend;
        // }

        // Query both + mix + sort + paginate
        const pipeline: any[] = [
          // --- sales_executive users ---
          { $match: userMatch },
          {
            $addFields: {
              source: "sales_executive",
            },
          },
          {
            $project: {
              _id: 1,
              source: 1,
              userName: 1,
              email: 1,
              phoneNumber: 1,
              imgUrl: 1,
              role: 1,
              isSuspend: 1,
              createdAt: 1,
              updatedAt: 1,

              // optional user fields
              location: 1,
              designation: 1,
              priority: 1,
              salesAgentTarget: 1,
            },
          },

          // --- union vendor employees ---
          {
            $unionWith: {
              coll: VendorEmployee.collection.name,
              pipeline: [
                { $match: employeeMatch },
                {
                  $addFields: {
                    source: "vendor_employee",
                  },
                },
                {
                  $project: {
                    _id: 1,
                    source: 1,
                    vendorId: 1,
                    userName: 1,
                    email: 1,
                    phoneNumber: 1,
                    imgUrl: 1,
                    role: 1,
                    isSuspend: 1,
                    createdAt: 1,
                    updatedAt: 1,

                    // vendor employee fields
                    accType: 1,
                    access: 1,
                    isSelectedWareHouse: 1,
                    allowWareHouse: 1,
                  },
                },
              ],
            },
          },

          // sort mixed result
          { $sort: { createdAt: -1 } },

          // pagination + total
          {
            $facet: {
              // data: [{ $skip: skip }, { $limit: Number(limit) }],
              data: [{ $limit: Number(limit) }],

              total: [{ $count: "count" }],
            },
          },
        ];

        const agg = await User.aggregate(pipeline);

        const data = agg?.[0]?.data ?? [];
        const total = agg?.[0]?.total?.[0]?.count ?? 0;

        resolve({
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
          data,
        });
      } catch (error: any) {
        reject(error.message);
      }
    });
  }



};
