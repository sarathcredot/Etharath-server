


import express from "express"
const router = express.Router()
import { targetController } from "../../controllers/salesAgent/targetController"


router.get("/", targetController.getmonthlyTargetSummary)
router.get("/orders", targetController.getallOrdersThisDate)
router.get("/claims", targetController.getallClThisDate)







export default router;