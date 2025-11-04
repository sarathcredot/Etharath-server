

import express from "express"
const router = express.Router()
import { salesAgentClaimController } from "../../controllers/salesAgent/claimController"



router.get("/", salesAgentClaimController.getAllAssignedMyClaimsByLocation)
router.get("/assigned", salesAgentClaimController.getAllAssignedMyClaims)
router.post("/", salesAgentClaimController.createCliamRequest)
router.get("/:claimId", salesAgentClaimController.getClaimDetailsByID)
router.put("/:claimId/update-status", salesAgentClaimController.updateCliamStatus)






export default router