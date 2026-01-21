


import express from "express"
const router = express.Router()
import { topController } from "../../controllers/retailer/topController"





router.get("/vendors", topController.getTopVendors)
router.get("/vendors/:id", topController.getVendorsId)
router.get("/vendors/:id/products", topController.getVendorsAllProducts)
router.get("/vendors/:id/warehouse", topController.getVendorAllWarehouse)
router.get("/vendors/:id/experts", topController.getVendorExperts)










export default router
