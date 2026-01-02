
import { ObjectId } from "mongoose"
import { Blog, BlogTag, BlogCategory } from "../../../models/blog"
import { IBlogType } from "../../../types/blog"
import { GetallArrgu } from "../../../types/product"




export const blogService = {



    createBlogTag: (tag: string) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await BlogTag.updateOne({},
                    {
                        $push: { tags: tag }
                    },
                    { upsert: true }
                )

                resolve(result)

            } catch (error: any) {

                reject(error.message)

            }
        })

    },


    getAllBlogTages: ({ search, page, limit }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                const query: any = {};

                console.log("s", search)
                // 🔍 Search in tags array
                if (search) {
                    query.tags = { $regex: search, $options: "i" };
                }

                const skip = (page - 1) * limit;

                const [data, total] = await Promise.all([
                    BlogTag.find(query)
                        .skip(skip)
                        .limit(limit)
                        .sort({ _id: -1 }),

                    BlogTag.countDocuments(query)
                ]);

                resolve({
                    data,
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)

                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    },


    deleteBlogTag: (tag: string) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await BlogTag.updateOne({},
                    {
                        $pull: { tags: tag }
                    },
                    {
                        upsert: true
                    }
                )

                resolve(result)


            } catch (error: any) {

                reject(error.message)
            }
        })
    },



    createBlogCategory: (category: string) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await BlogCategory.updateOne({},
                    {
                        $push: { categories: category }
                    },
                    { upsert: true }
                )

                resolve(result)

            } catch (error: any) {

                reject(error.message)

            }
        })


    },


    getAllBlogCategory: ({ search, page, limit }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {
                const query: any = {};

                // 🔍 Search inside categories array
                if (search) {
                    query.categories = { $regex: search, $options: "i" };
                }

                const skip = (page - 1) * limit;

                const [data, total] = await Promise.all([
                    BlogCategory.find(query)
                        .skip(skip)
                        .limit(limit)
                        .sort({ _id: -1 }),

                    BlogCategory.countDocuments(query)
                ]);

                resolve({
                    data,
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)

                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    },


    deleteBlogCategory: (category: string) => {

        return new Promise(async (resolve, reject) => {

            try {


                const result = await BlogCategory.updateOne({},
                    {
                        $pull: { categories: category }
                    },
                    {
                        upsert: true
                    }
                )

                resolve(result)


            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    addBlog: (data: IBlogType) => {

        return new Promise(async (resolve, reject) => {

            try {


                const final = new Blog({

                    title: data.title,
                    content: data.content,
                    imgUrl: data.imgUrl,
                    date: data.date,
                    tags: data.tags,
                    category: data.category

                })

                const result = await final.save()

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    getAllBlogs: ({ search, limit, page }: GetallArrgu) => {
        return new Promise(async (resolve, reject) => {
            try {

                const skip = (page - 1) * limit;
                let query: any = {};

                // 🔍 Search logic
                if (search) {
                    query = {
                        $or: [
                            { title: { $regex: search, $options: "i" } },

                        ]
                    };
                }

                const [blogs, total] = await Promise.all([

                    Blog.aggregate([
                        { $match: query },
                        { $sort: { date: -1 } },
                        { $skip: skip },
                        { $limit: limit }
                    ]),

                    Blog.countDocuments(query)
                ]);

                resolve({
                    result: blogs,
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)

                });

            } catch (error: any) {
                reject(error.message);
            }
        });
    },


    deleteBlog: (blogId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.findByIdAndDelete({ _id: blogId })

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })

    },

    getBlogDetailById: (blogId: any) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.findById({ _id: blogId })

                if (!result) {

                    throw new Error("blog not found")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },


    updateBlogById: (blogId: any, data: IBlogType) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.findByIdAndUpdate({ _id: blogId },

                    { ...data },
                    { new: true }
                )

                if (!result) {

                    throw new Error("blog not found")
                }

                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })
    },

    updateBlogStatus: (blogId: any, status: boolean) => {

        return new Promise(async (resolve, reject) => {

            try {

                const result = await Blog.findByIdAndUpdate({ _id: blogId },
                    {
                        $set: {
                            status: status
                        }
                    },
                    {
                        new: true
                    }
                )

                if (!result) {

                    throw new Error("Blog not found")
                }


                resolve(result)

            } catch (error: any) {

                reject(error.message)
            }
        })

    }





}