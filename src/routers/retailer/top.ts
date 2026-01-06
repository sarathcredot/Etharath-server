


import express from "express"
const router = express.Router()
import { topController } from "../../controllers/retailer/topController"





router.get("/vendors", topController.getTopVendors)
router.get("/vendors/:id", topController.getVendorsId)







export default router
