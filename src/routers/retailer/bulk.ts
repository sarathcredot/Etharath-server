

import express from "express"
const router = express.Router()
import { bulkController } from "../../controllers/retailer/bulkController"




router.get("/stream-orders", bulkController.streamOrders)
router.get("/stream-claims", bulkController.streamClaims)



export default router
