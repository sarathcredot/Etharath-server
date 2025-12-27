

import express from 'express';
const router = express.Router();
import { auth } from "../middlewares/auth"
import { UpdateUserSchema } from "../schema.ts/auth"
import { validation } from "../utils/validation"
import { userController } from "../controllers/userController"
import { kycDetailsSchema } from '../schema.ts/kyc';
import { kycController } from '../controllers/kycController';
import { adminSubscriptionController } from '../controllers/admin/subscriptionController';


// router.use(auth)

// account

router.post("/", userController.createAUser)

router.get("/", auth, userController.getProfile)

router.put("/", auth, userController.updateProfile)

// sales agent profile update only
router.put("/sales-agent", auth, userController.updateProfileSalesAgent)

// kyc 

router.get("/", kycController.getKyc)

router.post("/create-Kyc", kycController.createKyc)

router.put("/update-kyc", auth, kycController.updateKyc)

router.delete("/kyc-delete", auth, kycController.deleteKyc)


// preference / priority management

router.get("/:id/priority", auth, userController.getPriority)

router.post("/:id/priority/", userController.createPriority)

router.put("/:id/priority/", auth, userController.updatePriority)


//subscribe

router.put("/purchase-plan", adminSubscriptionController.subscribeAPlanForUser)
router.post("/support", auth, userController.sendSupportRequest)













export default router