



import { z } from 'zod';


export const productSchema = z.object({

    productName: z.string().min(1, "Product name is required"),
    brand: z.string().min(1, "Brand ID is required").regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId format"),
    // category: z.string().min(1, "Category is required"),
    imageUrl: z.array(z.string().min(1, "Image is required")).nonempty("At least one image is required"),
    origin: z.string().min(1, "Origin ID is required").regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId format"),

    yearOfManufacturer: z.string().min(1, "Year of manufacturer ID is required").regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId format"),
    width: z
        .number()
        .positive("Width must be greater than 0"),

    height: z
        .number()
        .positive("Height must be greater than 0"),

    size: z
        .number()
        .min(1, "Size is required")




}); 