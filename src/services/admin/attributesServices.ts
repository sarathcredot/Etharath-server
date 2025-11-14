

import { Attributes } from "../../models/attribute"




export const attributesService = {


    addAttribute: (data: { type: string, attribute: string, priority: number }) => {

        return new Promise(async (resolve, reject) => {

            try {

                const existing = await Attributes.findOne({
                    [`${data.type}.value`]: data.attribute.toString(),
                });

                if (existing) {
                    throw new Error("This attribute already exists");
                }

                // Prepare new attribute object
                const newAttribute = {
                    value: data.attribute,
                    priority: data.priority
                };

                // Push to correct array
                const result = await Attributes.updateOne(
                    {

                    },
                    { $push: { [data.type]: newAttribute } },
                    { upsert: true }
                );

                resolve(result);

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAttributes: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Attributes.find()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    deleteAttribute: (data: { type: string, attributeId: any }) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Attributes.updateOne(
                    {},
                    { $pull: { [data.type]: { _id: data.attributeId } } },
                    { upsert: true }
                );

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    updateStatus: (data: { type: string, attributeId: any, status: boolean }) => {

        return new Promise(async (resolve, reject) => {
            try {
                const result = await Attributes.updateOne(

                    { [`${data.type}._id`]: data.attributeId },

                    { $set: { [`${data.type}.$.status`]: data.status } }
                );

                resolve(result);

            } catch (error: any) {

                reject(error.message);
            }
        });

    }

}