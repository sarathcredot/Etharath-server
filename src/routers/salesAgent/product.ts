


import express from "express"
const router = express.Router()
import { salesAgentProductController } from "../../controllers/salesAgent/productController"




router.get("/", salesAgentProductController.getAllProducts)
router.get("/products-for-order-create", salesAgentProductController.getAllMyProductForOrderCreate)
router.get("/:proId", salesAgentProductController.getStockById)
// router.get("/:proId/product-stocks", salesAgentProductController.productStockDetailsById)








export default router



