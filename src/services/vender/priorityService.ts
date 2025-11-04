
import { Priority } from "../../models/priority"
import mongoose from "mongoose";
import { Brand } from "../../models/brand";
import {IcreatePriorty} from "../../types/userTypes"





export const priorityService = {


    addPriority: async (userId: any, data: IcreatePriorty) => {

        return new Promise(async (resolve, reject) => {

            try {

                // check if user already has a brand priority document
                let brandPriority = await Priority.findOne({ userId });

                if (!brandPriority) {
                    // create new document if not exists
                    brandPriority = new Priority({ userId, brands: [] });
                }

                // add new brands to the existing list
                for (const brand of data?.brands) {
                    // check if brand already exists
                    const exists = brandPriority!.brands.some(b => b.brandId.toString() === brand.brandId);
                    const brandData = await Brand.findById(brand.brandId);

                    if (!exists) {

                        if (!brandData || !brandData.isActive) {
                            throw new Error(`Brand ${brandData?.name} is not active or does not exist.`);
                        }

                        brandPriority!.brands.push(brand);

                    } else {


                        throw new Error(`Brand ${brandData?.name} already exists in priority list.`);
                    }
                }

                brandPriority.averageMonthlyVolume = data?.averageMonthlyVolume
                brandPriority.pymentMethod = data?.pymentMethod


                await brandPriority.save();

                resolve(brandPriority);

            } catch (error) {

                reject(error);
            }
        });
    },

    getPriority: async (userId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const brandPriority = await Priority.aggregate([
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
                            brandDetails: 1,
                            averageMonthlyVolume:1,
                            pymentMethod:1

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

                const updatedBrandPriority = await Priority.findOneAndUpdate(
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




