


import express from "express"
const router = express.Router()
import { targetController } from "../../controllers/salesAgent/targetController"


router.get("/", targetController.getmonthlyTargetSummary)





export default router;