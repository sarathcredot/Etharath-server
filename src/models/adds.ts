


import { Schema, model, Document, ObjectId } from 'mongoose';
import tr from 'zod/v4/locales/tr.cjs';



const addsSchema = new Schema({

       imgUrl: {
              type: String,
              required: tr
       },
       isSuspend: {
              type: Boolean,
              default: false
       },
       priority: {
              type: Number,
              default: 0
       },
})


export const Adds = model("Adds", addsSchema)
