
import { Schema, model, Document, ObjectId } from 'mongoose';


const imageTemSchema = new Schema({

    originalName: {
        type: String,

    },
    url: {
        type: String
    }
})


export const ImageTem = model("ImageTem", imageTemSchema);
