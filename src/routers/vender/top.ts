

import express from "express"
const router = express.Router()
import { topController } from "../../controllers/vender/topController"





router.get("/retailers", topController.getTopRetailers)
router.get("/retailers/:id", topController.geRetaileriById)







export default router




