
import { Priority } from "../../models/priority"
import mongoose from "mongoose";
import { Brand } from "../../models/brand";
import { IcreatePriorty } from "../../types/userTypes"
import { any } from "zod";





export const priorityService = {




    getPriority: async (userId: any) => {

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
                    { new: true, upsert: true }
                );

                resolve(updatedPriority);

            } catch (error) {

                reject(error);
            }
        });
    },


}




