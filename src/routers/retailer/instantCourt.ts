

import express from "express"
const router = express.Router()
import { instantCourtController } from "../../controllers/retailer/instantCourtController"




router.get("/", instantCourtController.getCourt)
router.post("/", instantCourtController.addCourt)










export default router