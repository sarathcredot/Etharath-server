
import express from "express"
const router = express.Router()
import { dashboardController } from "../../controllers/vender/dashboardController"


router.get("/", dashboardController.getAllCountData)

router.get("/order-data", dashboardController.getOrderDataForGraphical)

router.get("/top-products", dashboardController.getTopSellingStockByVendor)

router.get("/sales-executive-data", dashboardController.getSalesExecutiveData)




export default router;
