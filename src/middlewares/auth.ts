

import { Request, Response } from "express"
import { handleResponse } from "../utils/responseHandler"
import { User } from "../models/user"
import { verify } from "jsonwebtoken"
import { VendorEmployee } from "../models/vendorEmployee"
import { Kyc } from "../models/kyc"


export const auth = async (req: any, res: Response, next: any) => {
    console.log("auth check")

    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) {

            console.log("no token")
            throw new Error();
        }

        const decoded: any = verify(token, process.env.JWT_SECRET || "");

        console.log('decoded', decoded);

        const kycData = await Kyc.findOne({ _id: decoded.userId });
        let vendor;
        if(kycData){

             vendor = await User.findOne({ _id: kycData.createdBy });
            }
        const userData = await User.findOne({ _id: decoded.userId });

        const employeeData = await VendorEmployee.findOne({ _id: decoded.userId });

        const user =vendor|| userData || employeeData as any;

        console.log("user", user)



        if (!user) {
            throw new Error();
        }

        // if(user.isSuspend){

        //      throw new Error("Your account is suspended. Please contact support.");
        // }



        
        req.user = user;
        req.token = token;

        next();
    } catch (error) {
        console.log("err", error)
        handleResponse.handleError(res, "", "Please authenticate", 401)
    }


}