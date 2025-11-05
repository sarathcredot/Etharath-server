
import express from "express"
const router = express.Router()
import { dashboardController } from "../../controllers/salesAgent/dashboardController"



router.get("/", dashboardController.getTotalPendingOrderClaimProductCount)



export default router