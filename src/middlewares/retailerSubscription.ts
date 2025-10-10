



import { Request, Response } from "express"
import { handleResponse } from "../utils/responseHandler"
import { User } from "../models/user"
import { SubscriptionPlan } from "../models/subscription"
import { SubOrder } from "../models/subscriptionOrdes"



export const retailerSubscriptionValidator = (relation: string) => {

    return async (req: any, res: Response, next: any) => {

        try {

            const userId = req.user._id;
            const userDetails: any = await User.findById(userId);

            // Check if the user account was created within the last 7 days?

            const accountCreationDate = userDetails?.createdAt;
            const currentDate = new Date();
            const sevenDaysInMillis = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

            let isNewUser = false;

            if (accountCreationDate && (currentDate.getTime() - new Date(accountCreationDate).getTime()) < sevenDaysInMillis) {
                // Account is less than 7 days old → treat as new user
                isNewUser = true;
            }

            // If user is new, skip subscription validation
            if (isNewUser) {
                // Allow all features for free
                return next();
            }

            if (!userDetails.active_plan) {
                return handleResponse.handleError(res, "", "Please purchase a plan", 403);
            }

            const subOrder = await SubOrder.findById(userDetails.active_plan);

            if (!subOrder) {
                return handleResponse.handleError(res, "", "Plan not found", 404);
            }

            const today = new Date();
            const planEndDate = new Date(subOrder.plan_end_date);

            if (planEndDate <= today) {
                return handleResponse.handleError(res, "", "Your plan has expired", 403);
            }


            


        } catch (error: any) {


            handleResponse.handleError(res, "", error.message, 500);


        }


    }
}