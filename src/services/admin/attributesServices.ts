

import { Attributes } from "../../models/attribute"
import { GetallArrgu } from "../../types/product";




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

    getAttributes: (attribute: any, { search, status, limit, page }: GetallArrgu) => {

        return new Promise(async (resolve, reject) => {

            try {


                const matchConditions: any = {};

                if (search) {
                    matchConditions[`${attribute}.value`] = { $regex: search, $options: 'i' };
                }

                if (attribute === 'origin') {

                }

                const pileline = [

                    { $unwind: `$${attribute}` },
                    { $match: matchConditions },
                     { $replaceRoot: { newRoot: `$${attribute}` } },
                    // {
                    //     $project: {
                    //         _id: `$${attribute}._id`,
                    //         value: `$${attribute}.value`,
                    //         status: `$${attribute}.status`,
                    //         priority: `$${attribute}.priority`,
                    //     },
                    // },
                ];

                const dataPipeline = [...pileline,
                { $skip: (page - 1) * limit },
                { $limit: limit }]

                const countPipeline = [...pileline,
                { $count: 'total' }]

                const [attributesResult, countResult] = await Promise.all([
                    Attributes.aggregate(dataPipeline),
                    Attributes.aggregate(countPipeline)
                ]);

                const total = countResult[0] ? countResult[0].total : 0;

                resolve({
                    result: attributesResult,
                    atttribute: attribute,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    message: "Attributes fetched successfully"
                });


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