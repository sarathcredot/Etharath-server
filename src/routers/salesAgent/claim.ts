

import express from "express"
const router = express.Router()
import { salesAgentClaimController } from "../../controllers/salesAgent/claimController"



router.get("/", salesAgentClaimController.getAllClaimsByLocation)
router.get("/assigned", salesAgentClaimController.getAllAssignedMyClaims)
router.get("/history", salesAgentClaimController.getAllAssignedMyClaimsHistory)
router.post("/", salesAgentClaimController.createCliamRequest)
router.get("/:claimId", salesAgentClaimController.getClaimDetailsByID)
router.patch("/:claimId/update-status", salesAgentClaimController.updateCliamStatus)
router.patch("/:claimId/self-assign", salesAgentClaimController.claimSelfAssigned)
router.patch("/:claimId/self-drop", salesAgentClaimController.claimSelfDrop)






export default router