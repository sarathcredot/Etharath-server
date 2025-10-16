

import express from "express"
const router = express.Router()
import { subcriptionController } from "../../controllers/retailer/subscriptionController"




router.get("/", subcriptionController.getAllSubscriptionOrders)
router.get("/plans", subcriptionController.getAllPlans)
router.post("/purchase", subcriptionController.purchaseSubscriptionPlan)
router.get("/:orderId", subcriptionController.getSubscriptionOrderDetailsById)






export default router