


import express from "express"
const router = express.Router()
import { warehouseController } from '../../controllers/admin/warehouseController'



router.get("/:waerehouseId/orders", warehouseController.getAllOrder)
router.get("/:waerehouseId/claims", warehouseController.getAllClaims)
router.get("/:waerehouseId/products", warehouseController.getAllProductS)




export default router