

import { Blog } from "../models/blog"
import { Brand } from "../models/brand"
import { Offers } from "../models/offers"
import { SubscriptionPlan } from "../models/subscription"
import { RoleType } from "../types/subscription"
import { Attributes } from "../models/attribute"



export const commonService = {


    getAllOffers: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.find()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllBlogs: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Offers.find()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    // get all subscription plans. 

    getAllSubscriptionPlans: (role: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await SubscriptionPlan.find({ role: role })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })

    },


    // get all brands

    getAllBrands: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Brand.find().sort({ priority: 1 })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    // get all attributes

    getAllAttributes: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Attributes.aggregate(

                   [ {
                        $project: {
                            origin: {
                                $filter: {
                                    input: "$origin",
                                    as: "item",
                                    cond: { $eq: ["$$item.status", true] },
                                },
                            },
                            yearOfManufacturer: {
                                $filter: {
                                    input: "$yearOfManufacturer",
                                    as: "item",
                                    cond: { $eq: ["$$item.status", true] },
                                },
                            },
                        },
                    }]

                )

                resolve(result[0])

            } catch (error: any) {

                reject(error.message)
            }
        })
    }

}