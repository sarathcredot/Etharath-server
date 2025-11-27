


import express from "express"
const router = express.Router()
import { vendorCustomerController } from "../../controllers/vender/customerController"



router.get("/", vendorCustomerController.getCustomersByVendor);
router.post("/", vendorCustomerController.addCustomer);
router.get("/:customerId", vendorCustomerController.getCustomerDetailsById);






export default router;

