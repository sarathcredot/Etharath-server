import { Order } from '../../models/order';

export const topServiceByRetailer = {
  getTopVendors: (limit = 10) => {
    console.log({ limit });
    return new Promise(async (resolve, reject) => {
      try {
        const result = await Order.aggregate([
          {
            $match: {
                isDelated: false,
              status: { $nin: ['cancelled', 'deleted', 'rejected'] },
            },
          },
          {
            $group: {
              _id: '$vendorId',
              totalOrders: { $sum: 1 },
              totalQuantity: { $sum: '$quantity' },
              totalAmount: { $sum: '$totalPrice' },
            },
          },
          {
            $sort: { totalAmount: -1 },
          },

          {
            $lookup: {
              from: 'users',
              localField: '_id',
              foreignField: '_id',
              as: 'vendor',
            },
          },
          {
            $lookup: {
              from: 'kycs',
              localField: '_id',
              foreignField: 'createdBy',
              as: 'kycInfo',
            },
          },
          {
            $unwind: '$vendor',
          },
          {
            $unwind: '$kycInfo',
          },
          {
            $project: {
              _id: 0,
              vendorId: '$vendor._id',
              businessName: '$kycInfo.business_name',
              location: '$kycInfo.location',
              logo: '$kycInfo.vendor_logo',
              shop_photo: '$kycInfo.shop_photo_logo',
              totalOrders: 1,
              totalQuantity: 1,
              totalAmount: 1,
              kycInfo: 1,
              vendor: 1,
            },
          },
          {
            $limit: limit,
          },
        ]);

        resolve(result);
      } catch (error: any) {
        reject(error?.message);
      }
    });
  },
};
