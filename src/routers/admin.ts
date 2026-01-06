
import express from "express"
const router = express.Router()
import authRouter from "./admin/auth"
import adminKycRout from "./admin/kyc"
import { auth } from "../middlewares/auth"
import { checkIsAdmin } from "../middlewares/checkIsAdmin"
import userControllRoute from "./admin/user"
import brandRouter from "./admin/brand"
import productRouter from "./admin/product"
import salesAgentRouter from "./admin/salesAgent"
import orderRouter from "./admin/order"
import claimRouter from "./admin/claim"
import attributesRouter from "./admin/attributes"
import proCategoryRouter from "./admin/proCategory"
import blogRouter from "./admin/cms/blog"
import offersRouter from "./admin/cms/offers"
import subscriptionPlanRouter from "./admin/subscription"
import subscriptionPlanOrderRouter from "./admin/subscriptionOrders"
import customerSupportRouter from "./admin/support"
import dashboaedRouter from "./admin/dashboard"
import buikImportRouter from "./admin/buikImport"
import warehouseRouter from "./admin/warehouse"
import addsRouter from "./admin/cms/adds"



// auth validation
router.use(auth)

// is admin check
router.use(checkIsAdmin())





router.use("/auth", authRouter)
router.use("/kyc", adminKycRout)
router.use("/users", userControllRoute)
router.use("/brand", brandRouter)
router.use("/product", productRouter)
// router.use("/sales-agent", salesAgentRouter)
router.use("/order", orderRouter)
router.use("/claim", claimRouter)
router.use("/attributes", attributesRouter)
router.use("/procategory", proCategoryRouter)
router.use("/cms/blog", blogRouter)
router.use("/cms/offers", offersRouter)
router.use("/cms/adds", addsRouter)

router.use("/subcription-plans", subscriptionPlanRouter)
router.use("/subcription-orders", subscriptionPlanOrderRouter)
router.use("/support", customerSupportRouter)
router.use("/dashboard", dashboaedRouter)
router.use("/bulk-import", buikImportRouter)
router.use("/waerehouse", warehouseRouter)
















export default router



