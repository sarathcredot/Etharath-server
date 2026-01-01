
import { Priority } from "../../models/priority"
import mongoose from "mongoose";
import { Brand } from "../../models/brand";
import { IcreatePriorty } from "../../types/userTypes"





export const priorityService = {


    addPriority: (userId: any, data: IcreatePriorty) => {

        return new Promise(async (resolve, reject) => {

            try {

                const {
                    brands,
                    authorised_brands,
                    typeOfTyers,
                    paymentMethod,
                    averageMonthlyVolume
                } = data;

                let savedBrands: any = [];
                let savedAuthorisedBrands: any = [];

                for (const brand of brands) {

                    const brandExists = await Brand.findById(brand.brandId);

                    if (brandExists && brandExists.isActive) {
                        savedBrands.push(brand.brandId);
                    }

                }

                for (const brand of authorised_brands) {

                    const brandExists = await Brand.findById(brand.brandId);

                    if (brandExists && brandExists.isActive) {
                        savedAuthorisedBrands.push(brand.brandId);
                    }

                }

                const priorityData = new Priority({
                    userId: new mongoose.Types.ObjectId(userId),
                    brands: savedBrands,
                    authorised_brands: savedAuthorisedBrands,
                    typeOfTyers,
                    paymentMethod,
                    averageMonthlyVolume
                });

                await priorityData.save();

                resolve(priorityData);

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getPriority: (userId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const priority = await Priority.findOne({ userId })

                    .populate("brands.brandId", "name")
                    .populate("authorised_brands.brandId", "name");

                resolve(priority);

            } catch (error) {

                reject(error);
            }
        });
    },

    updatePriority: async (userId: any, data: IcreatePriorty) => {

        return new Promise(async (resolve, reject) => {

            try {

                const updatedPriority = await Priority.findOneAndUpdate(
                    { userId },
                    { $set: data },
                    { new: true, }
                );

                resolve(updatedPriority);

            } catch (error) {

                reject(error);
            }
        });
    },



}




