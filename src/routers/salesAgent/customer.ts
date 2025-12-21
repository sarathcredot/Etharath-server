
import express from "express"
const router = express.Router()
import { customerController } from "../../controllers/salesAgent/customerController"


router.get("/", customerController.getAllCustomers)



export default router