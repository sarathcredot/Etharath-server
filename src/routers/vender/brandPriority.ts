

import { brandPriorityController } from "../../controllers/vender/brandPriorityController"
import express from "express"
const router = express.Router()




router.get("/", brandPriorityController.getPriorityBrands)
router.post("/", brandPriorityController.addPriorityBrands)
router.put("/:brandId/update", brandPriorityController.removeBrandPriority)



export default router;