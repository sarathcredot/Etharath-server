

import express from "express"
const router = express.Router()
import { salesAgentOrderController } from "../../controllers/salesAgent/orderController"



router.get("/", salesAgentOrderController.getAllOrdersByLocation)
router.get("/not-claim-request", salesAgentOrderController.getAllOrdersByNotClaimRequest)
router.post("/", salesAgentOrderController.createOrder)
router.get("/assigned", salesAgentOrderController.getAllMyAssignedOrders)
router.get("/history", salesAgentOrderController.getAllMyAssignedOrdersHistory)
router.get("/created-orders", salesAgentOrderController.getAllCreatedOrders)
router.get("/:orderId", salesAgentOrderController.getOrderById)
router.patch("/:orderId/update-status", salesAgentOrderController.updateOrderDetails)
router.patch("/:orderId/self-assign", salesAgentOrderController.orderSelfAssigned)
router.patch("/:orderId/self-drop", salesAgentOrderController.orderSelfDrop)







export default router