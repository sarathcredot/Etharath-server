


import { Adds } from "../../../models/adds"




type IAddstype = {

    imgUrl: string,
    priority?: number


}


export const addsService = {

    createAdds: (data: IAddstype) => {

        return new Promise(async (resolve, reject) => {

            try {

                const createAdds = new Adds({ ...data })

                const result = await createAdds.save()

                resolve({})

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    getAdds: () => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.find()

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    getAddById: (id: any) => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.findById(id)

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    deleteAdd: (id: any) => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.findByIdAndDelete(id)

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    UpdateStatus: (id: any, status: any) => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.findByIdAndUpdate({ _id: id }, {
                    $set: {
                        isSuspend: status
                    },

                },
                    {
                        new: true
                    }
                )

                resolve(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },




}