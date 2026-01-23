

import express from "express"
const router = express.Router()
import { vendorOrderController } from "../../controllers/vender/orderController"




router.get("/", vendorOrderController.getAllMyOrders)
router.get("/not-claim-request", vendorOrderController.getAllOrdersByNotClaimRequest)
router.post("/", vendorOrderController.createOrder)
router.get("/:orderId", vendorOrderController.getOrderById)
router.put("/:orderId/update-status", vendorOrderController.updateOrderStatus)
router.put("/:orderId/update-price", vendorOrderController.updateOrderPrice)
router.put("/:orderId/add-discount", vendorOrderController.addDiscountinOrder)
router.delete("/:orderId", vendorOrderController.deleteOrderById)










export default router