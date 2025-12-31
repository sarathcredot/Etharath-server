


import express from "express"
const router = express.Router()
import { topController } from "../../controllers/retailer/topController"





router.get("/vendors", topController.getTopVendors)






export default router
