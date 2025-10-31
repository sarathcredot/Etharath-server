


import express from "express";
const router = express.Router();
import { auth } from "../middlewares/auth"
import { checkIsRetailer } from "../middlewares/checkIsRetailer";
import retailerProductRouter from "./retailer/product"
import retailerOrderRouter from "./retailer/order"
import retailerCliamRouter from "./retailer/claim"
import retailerCartRouter from "./retailer/cart"
import retailerInstantCourtRouter from "./retailer/instantCourt"
import retailerSubscriptionRouter from "./retailer/subscription"
import { retailerSubscriptionValidator } from "../middlewares/retailerSubscription"
import { verifyAccountIsSuspended } from "../middlewares/checkAccountActive";
import brandPriorityRouter from "./retailer/brandPriority"




// auth validation
router.use(auth)

// check if the user is a retailer

router.use(checkIsRetailer())

// check account is suspended
router.use(verifyAccountIsSuspended)




router.use("/product", retailerProductRouter)
router.use("/order", retailerOrderRouter)
router.use("/claim", retailerSubscriptionValidator(""), retailerCliamRouter)
router.use("/cart", retailerSubscriptionValidator(""), retailerCartRouter)
router.use("/instant-court", retailerSubscriptionValidator(""), retailerInstantCourtRouter)
router.use("/subscription", retailerSubscriptionRouter)
router.use("/brand-priority", brandPriorityRouter);















export default router;