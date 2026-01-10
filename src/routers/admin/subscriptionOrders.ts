


import express from "express"
const router = express.Router()
import { adminSubscriptionController } from "../../controllers/admin/subscriptionController"



router.put("/purchase-plan", adminSubscriptionController.subscribeAPlanForUser)

router.get("/:userId", adminSubscriptionController.getAllSubscriptionPurchaseTransactions)


router.get("/:planId/all-active", adminSubscriptionController.getPlanUnderAllActiveOrders)

router.get("/:planId/order/:orderId", adminSubscriptionController.getSubScriptionOrderDetailsById)

router.patch("/:planId/order/:orderId", adminSubscriptionController.updateSubscriptionOrderExpiryDate)




export default router;