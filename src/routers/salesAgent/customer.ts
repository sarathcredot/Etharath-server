
import express from "express"
const router = express.Router()
import { customerController } from "../../controllers/salesAgent/customerController"


router.get("/", customerController.getAllCustomers)
router.get("/:id", customerController.getCustomerDetails)
router.get("/:id/order-claim-history", customerController.getCustomerOrderAndClaims)



export default router