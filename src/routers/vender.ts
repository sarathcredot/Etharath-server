
import express from "express";
const router = express.Router();
import venderProductRouter from "./vender/product"
import vendorOrderRouter from "./vender/order"
import vendorSalesAgentRouter from "./vender/salesAgent"
import vendorCliamRouter from "./vender/claim"
import vendorSubscriptionRouter from "./vender/subscription"
import vendorDashboardRouter from "./vender/dashboard"
import { auth } from "../middlewares/auth"
import { checkIsVendorAndEmployee, checkIsVendor } from "../middlewares/checkIsVender"
import { verifyAccountIsSuspended } from "../middlewares/checkAccountActive"
import { vendorSubscriptionValidator } from "../middlewares/vendorSubscripstion"
import vendorWarhouseRouter from "../routers/vender/warehouse"
import priorityRouter from "./vender/priority"
import customerRouter from "./vender/customer"
import offerRouter from "./vender/productOffer"
import employeeRouter from "./vender/employee"
import topRouters from "./vender/top"
import bulkRouter from "./vender/bulk"






// auth validation
router.use(auth)

// is vendor check
router.use(checkIsVendorAndEmployee())

// check account is suspended
router.use(verifyAccountIsSuspended)



router.use("/product", vendorSubscriptionValidator(""), venderProductRouter)
router.use("/order", vendorSubscriptionValidator(""), vendorOrderRouter)
router.use("/sales-agent", vendorSubscriptionValidator(""), vendorSalesAgentRouter)
router.use("/claim", vendorSubscriptionValidator(""), vendorCliamRouter)
router.use("/subscription", vendorSubscriptionRouter)
router.use("/dashboard", vendorDashboardRouter)
router.use("/warehouse", vendorWarhouseRouter);
router.use("/priority", priorityRouter);
router.use("/customer", customerRouter);
router.use("/offer", offerRouter);
router.use("/employee", checkIsVendor(), employeeRouter)
router.use("/top", topRouters)
router.use("/bulk", bulkRouter)













export default router;