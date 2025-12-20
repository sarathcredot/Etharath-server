
import express from "express"
const router = express.Router()
import { VendorEmployeeController } from "../../controllers/vender/employeeController"


router.get("/", VendorEmployeeController.getAllEmployees)
router.post("/", VendorEmployeeController.createEmployee)
router.get("/:employeeId", VendorEmployeeController.getEmployeeDetailsById)
router.put("/:employeeId", VendorEmployeeController.updateEmployeeDetailsById)
router.put("/:employeeId/issuspended", VendorEmployeeController.isSuspended)
router.delete("/:employeeId", VendorEmployeeController.deleteEmployee)




export default router