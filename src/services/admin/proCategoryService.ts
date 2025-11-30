

import { ProCategory } from "../../models/productCategory"

type ICategoryData = [
    {
        categoryName: string;
        fields: string[];
    }
];

export const proCategoryService = {

    createProductCategory: (data: ICategoryData) => {

        return new Promise(async (resolve, reject) => {

            try {

                data.forEach(async (category) => {

                    const newCategory = new ProCategory({
                        categoryName: category.categoryName,
                        fields: category.fields
                    });
                    await newCategory.save();
                });


                resolve({});

            } catch (error) {

                reject(error);
            }
        });
    },

    getAllCategory: () => {

        return new Promise(async (resolve, reject) => {

            try {

                const categories = await ProCategory.find();

                resolve(categories);

            } catch (error) {

                reject(error);
            }
        });
    },


}


