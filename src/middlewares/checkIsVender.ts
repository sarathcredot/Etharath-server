


import { handleResponse } from "../utils/responseHandler"
import { USER_ROLES } from "../utils/constants"
import { Request, Response } from "express"


const allowedRoles = [
  USER_ROLES.VENDER,
  USER_ROLES.VENDOR_EMPLOYEE
];

const allowedRoles2 = [
  USER_ROLES.VENDER,

];



export const checkIsVendorAndEmployee = () => {
  return async (req: any, res: Response, next: any) => {
    console.log("role check",req.user.role)
    try {
      if (!allowedRoles.includes(req.user.role)) {
        handleResponse.handleError(
          res,
          "",
          "Access denied, You do not have permission to perform this action",
          403
        );
        return;
      }

      console.log("role pass")
      next();
    } catch (error: any) {

      handleResponse.handleError(res, "", error.message, 500)
    }
  };
};



export const checkIsVendor = () => {
  return async (req: any, res: Response, next: any) => {
    console.log("role check")
    try {
      if (!allowedRoles2.includes(req.user.role)) {
        handleResponse.handleError(
          res,
          "",
          "Access denied, You do not have permission to perform this action",
          403
        );
        return;
      }

      console.log("role pass")
      next();
    } catch (error: any) {

      handleResponse.handleError(res, "", error.message, 500)
    }
  };
};

