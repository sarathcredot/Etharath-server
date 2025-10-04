
import { Request, Response } from "express"
import { handleResponse } from "../utils/responseHandler"
import { User } from "../models/user"
import { SubscriptionPlan } from "../models/subscription"
import { SubOrder } from "../models/subscriptionOrdes"



export const vendorSubscriptionValidator = (relation: string) => {

    return async (req: any, res: Response, next: any) => {

        try {

            const userId = req.user._id;
            const userDetails = await User.findById(userId);

            if (!userDetails || !userDetails.active_plan) {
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

            // check relation and call validation function 



        } catch (error: any) {


            handleResponse.handleError(res, "", error.message, 500);


        }


    }
}





const vendorStandardPlamValidator = {


    stockRelatedValidator: {

        addStock: () => {

        },
    },

    productRelated: {

        viewProduct: () => {

        },

        addProduct: () => {


        }

    },

    orderRelatedValidator: {



    }

}



const vendorExecutivePlamValidator = {


    stockRelatedValidator: () => {


    },

    orderRelatedValidator: () => {


    }

}