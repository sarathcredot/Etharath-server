
import express from "express";
const router = express.Router();
import { authController } from "../controllers/auth/auth"
import { validation } from "../utils/validation"
import { loginSchema, passwordSchema, otpSchema, UserRegisterSchema } from "../schema.ts/auth"



router.post("/register",
    validation(UserRegisterSchema),
    authController.register
)


router.post("/login",
    validation(loginSchema),
    authController.login
)



router.post("/verifyOtp",
    validation(otpSchema),
    authController.verifyOtp
)


router.post("/forget-password",
    authController.forgetPassword
)

router.post("/verify-reset-password-otp",

    authController.otpVerifyForResetPassword
)

router.post("/reset-password",

    authController.resetPassword
)
router.post("/request-register-otp",

    authController.requestRegisterOtp
)



export default router;

