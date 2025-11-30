
import express from "express"
const router = express.Router()
import { adminKycController } from "../../controllers/admin/kycController"
import { kycDetailsSchema } from "../../schema.ts/kyc"
import { validation } from "../../utils/validation"





router.get("/", adminKycController.getAllKyc)

router.get("/:id/kyc-details", adminKycController.getUserKycDetails)

router.post("/:id/create-kyc", validation(kycDetailsSchema), adminKycController.createUserKycDetails)


router.put("/:id/update-kyc", validation(kycDetailsSchema), adminKycController.updateUserKycDetails)


router.put("/:id/verify-kyc", adminKycController.kycVerification)


router.delete("/:id/kyc-delete", adminKycController.deleteUserKycDetails)










export default router