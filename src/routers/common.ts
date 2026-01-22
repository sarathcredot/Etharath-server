


import express from "express"
const router = express.Router()
import { handleResponse } from "../utils/responseHandler"
import { commonService } from "../services/commonService"
import { Request, Response } from 'express';




router.get("/blogs", async (req: Request, res: Response) => {

    try {
        console.log("hii")
        const result = await commonService.getAllBlogs()
        handleResponse.handleSuccess(res, result, "Blogs find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);

    }
})

router.get("/offers", async (req: Request, res: Response) => {

    try {

        const { priority } = req.query
        const parsedPriority =
      typeof priority === "string"
        ? priority.split(",").map(Number)
        : undefined;


        console.log(req.query)
        console.log({parsedPriority})

        const result = await commonService.getAllOffers(parsedPriority)
        handleResponse.handleSuccess(res, result, "Offers find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);

    }

})



router.get("/subscription-plans", async (req: Request, res: Response) => {


    try {

        const role: any = req.query.role

        if (!role) {
            throw new Error("Role is required");
        }


        const result = await commonService.getAllSubscriptionPlans(role)

        handleResponse.handleSuccess(res, result, "Subscriptions find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);

    }

})

router.get("/brand", async (req: Request, res: Response) => {

    try {

        const result = await commonService.getAllBrands()

        handleResponse.handleSuccess(res, result, "Brands find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);
    }
})

router.get("/attributes", async (req: Request, res: Response) => {

    try {

        const result = await commonService.getAllAttributes()
        handleResponse.handleSuccess(res, result, "Attributes find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);
    }
})

router.post("/request-otp", async (req: Request, res: Response) => {

    try {

        const { emailOrPhoneNumber, type } = req.body

        if (!emailOrPhoneNumber) {
            throw new Error("Email or Phone number is required");
        }

        if (!type) {
            throw new Error("Type is required");
        }

        await commonService.phoneNumerAndEmailOtpRequest(emailOrPhoneNumber, type)

        handleResponse.handleSuccess(res, {}, "OTP sent successfully", 200);
    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);
    }
})

router.post("/verify-otp", async (req: Request, res: Response) => {

    try {

        const { emailOrPhoneNumber, otp } = req.body

        if (!emailOrPhoneNumber) {
            throw new Error("Email or Phone number is required");
        }

        if (!otp) {
            throw new Error("OTP is required");
        }

        await commonService.phoneNumerAndEmailOtpverify(emailOrPhoneNumber, otp)

        handleResponse.handleSuccess(res, {}, "OTP verified successfully", 200);

    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);
    }
})



router.get("/adds", async (req: Request, res: Response) => {

    try {

        const result = await commonService.getAdds()
        handleResponse.handleSuccess(res, result, "Advertisements find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);

    }

})

router.get("/adds/:id", async (req: Request, res: Response) => {

    try {

        const { id } = req.params
        const result = await commonService.getAddById(id)
        handleResponse.handleSuccess(res, result, "Advertisement find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);

    }

})

router.get("/product-categories", async (req: Request, res: Response) => {

    try {

        const result = await commonService.getAllProductCategories()
        handleResponse.handleSuccess(res, result, "Product Categories find successfully", 200);


    } catch (error: any) {

        handleResponse.handleError(res, "", error, 500);

    }

})


export default router;