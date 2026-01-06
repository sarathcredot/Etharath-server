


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

                reject({})

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    getAdds: () => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.find()

                reject(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    getAddById: (id: any) => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.findById(id)

                reject(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },

    deleteAdd: (id: any) => {

        return new Promise(async (resolve, reject) => {

            try {



                const result = await Adds.findByIdAndDelete(id)

                reject(result)

            } catch (error: any) {

                reject(error?.message)
            }

        })
    },




}