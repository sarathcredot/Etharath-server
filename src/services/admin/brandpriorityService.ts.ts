
import { BrandPriority } from "../../models/brandPriority"
import mongoose from "mongoose";
import { Brand } from "../../models/brand";




export const brandPriorityService = {


    addPriorityBrands: async (userId: any, brands: { brandId: string; isAuthorized: boolean }[]) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check if user already has a brand priority document
                let brandPriority = await BrandPriority.findOne({ userId });

                if (!brandPriority) {
                    // create new document if not exists
                    brandPriority = new BrandPriority({ userId, brands: [] });
                }

                // add new brands to the existing list
                for (const brand of brands) {
                    // check if brand already exists
                    const exists = brandPriority!.brands.some(b => b.brandId.toString() === brand.brandId);

                    const brandData = await Brand.findById(brand.brandId);

                    if (!exists) {

                        // check is this brand active or not 

                        if (!brandData || !brandData.isActive) {
                            throw new Error(`Brand ${brandData?.name} is not active or does not exist.`);
                        }

                        brandPriority!.brands.push(brand);

                    } else {

                        throw new Error(`Brand ${brandData?.name} already exists in priority list.`);
                    }
                }

                await brandPriority.save();

                resolve(brandPriority);

            } catch (error) {

                reject(error);
            }
        });
    },

    getPriorityBrands: async (userId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const brandPriority = await BrandPriority.aggregate([
                    {
                        $match: { userId: new mongoose.Types.ObjectId(userId) }
                    },
                    {
                        $unwind: '$brands'
                    },
                    {
                        $lookup: {
                            from: 'brands',
                            localField: 'brands.brandId',
                            foreignField: '_id',
                            as: 'brandDetails'
                        }
                    },
                    {
                        $unwind: {
                            path: '$brandDetails',
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            brandId: '$brands.brandId',
                            isAuthorized: '$brands.isAuthorized',
                            brandDetails: 1
                        }
                    }
                ]);

                resolve(brandPriority);

            } catch (error) {

                reject(error);
            }
        });
    },

    removeBrandPriority: async (userId: any, brandId: string) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedBrandPriority = await BrandPriority.findOneAndUpdate(
                    { userId },
                    { $pull: { brands: { brandId } } },
                    { new: true }
                );

                resolve(updatedBrandPriority);

            } catch (error) {

                reject(error);
            }
        });
    },






}




