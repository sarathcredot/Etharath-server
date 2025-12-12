


import { z } from 'zod';


export const brandSchema = z.object({
    name: z.string().nonempty("brand name is required"),
    imageUrl: z.string().nonempty("brand image is required"),
    // imageUrl2: z.string().nonempty("brand image 2 is required"),
    priority: z.number().min(1, "Priority is required and must be at least 1")

}); 

export const brandisActiveSchema = z.object({
    isActive: z.boolean()
    
}); 