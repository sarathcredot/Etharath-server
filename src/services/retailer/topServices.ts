import mongoose from 'mongoose';
import { Order } from '../../models/order';
import { User } from '../../models/user';
import { USER_ROLES } from '../../utils/constants';

export const topServiceByRetailer = {



  getVendors: (limit = 10, sort: any, search: any) => {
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
  }


};
