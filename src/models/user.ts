import { Schema, model, Document, ObjectId } from 'mongoose';
import { IUserType } from '../types/userTypes';
import { USER_ROLES, VERIFY_STATUS } from '../utils/constants';



const UserSchema = new Schema<IUserType>({
    userName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        // unique: true
    },

    phoneNumber: {
        type: String,
        required: true,
        unique: true
    },
    imgUrl: {
        type: String,
    },
    password: {
        type: String,
    },

    role: {
        type: String,
        required: true,
        enum: USER_ROLES,


    },
    isVerified: {
        type: String,
        default: VERIFY_STATUS.PENDING
    },
    isSuspend: {
        type: Boolean,
        default: false
    },
    isAccount_deleted: {
        type: Boolean,
        default: false
    },
    salesAgentOwner: {             // if this user is a sales agent, this field will hold the ID of the vendor who owns this sales agent
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    location: {
        type: String,
        default: ""
    },
    eidNo: {

        type: String,
        default: ""
    },
    eidFile: {
        type: String,
        default: ""
    },
    eidExpiryDate: {
        type: Date,
    },
    vendorTag: {
        type: String
    },
    active_plan: {
        type: Schema.Types.ObjectId,
        ref: 'SubscriptionOrder',
        default: null
    },
    designation: {
        type: String
    },
    language: [String],
    salesAgentTarget: {
        type: Number,
        default: 0
    },
    priority: {
        type: Number,
        default: 0
    },


}, { timestamps: true });

UserSchema.index({ role: 1, isAccount_deleted: 1, createdAt: -1 });


export const User = model<IUserType>('User', UserSchema);





