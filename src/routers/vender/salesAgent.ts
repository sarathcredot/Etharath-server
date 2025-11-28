


import express from "express"
const router = express.Router()
import { vendorSalesAgentController } from "../../controllers/vender/salesAgentController"



router.get("/", vendorSalesAgentController.getSalesAgents);
router.post("/", vendorSalesAgentController.createSalesAgent);
router.get("/:agentId", vendorSalesAgentController.getSalesAgentById);
router.patch("/:agentId/suspend", vendorSalesAgentController.isSuspendSalesAgent);
router.put("/:agentId/target-update", vendorSalesAgentController.updateSalesAgentTarget);
router.get("/:agentId/target-report", vendorSalesAgentController.getSalesAgentTarget)
router.get("/:agentId/customers", vendorSalesAgentController.getallAssignedCustomersBySalesAgent)
router.get("/:agentId/orders", vendorSalesAgentController.getAllAssignedOrdersbySalesAgent)
router.get("/:agentId/claims", vendorSalesAgentController.getAllAssignedClaimsBySalesAgent)







export default router