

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

router.put("/", auth, validation(UpdateUserSchema), userController.updateProfile)


// kyc 

router.get("/", kycController.getKyc)

router.post("/create-Kyc", validation(kycDetailsSchema), kycController.createKyc)

router.put("/update-kyc", auth, validation(kycDetailsSchema), kycController.updateKyc)

router.delete("/kyc-delete", auth, kycController.deleteKyc)


// preference / priority management

router.get("/:id/priority", auth, userController.getPriority)

router.post("/:id/priority/", userController.createPriority)

router.put("/:id/priority/", auth, userController.updatePriority)


//subscribe

router.put("/purchase-plan", adminSubscriptionController.subscribeAPlanForUser)



router.post("/support", auth, userController.sendSupportRequest)













export default router