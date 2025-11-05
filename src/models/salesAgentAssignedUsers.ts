

import { Schema, model, Document, ObjectId } from 'mongoose';



const agentAssignedUsersSchema = new Schema({

    salesAgentId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    assignedUsers: [
        {
            userId: {

                type: Schema.Types.ObjectId,
                ref: "User",
                required: true
            }
        }
    ]


})


export const AgentAssignedUsers = model("AgentAssignedUsers", agentAssignedUsersSchema)
