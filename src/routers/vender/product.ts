

import express from "express"
const router = express.Router()
import { vendorProductController } from "../../controllers/vender/productController"
import { verifyAccountKyc } from "../../middlewares/checkAccountActive"
import { vendorSubscriptionValidator } from "../../middlewares/vendorSubscripstion"
import { SubscriptionRelation } from "../../utils/constants"




router.get("/", vendorProductController.getAllProducts)

router.post("/own-products", verifyAccountKyc, vendorProductController.addOwnProduct)

router.get("/own-products", vendorProductController.getOwnProducts)

router.patch("/own-products/:proId", verifyAccountKyc, vendorProductController.updateOwnProduct)


router.get("/myproducts", vendorProductController.getAllMyProduct)

// Find all my stock in products for order create
router.get("/myproducts-for-order-create", vendorProductController.getAllMyProductForOrderCreate)

//  find all categories for product

router.get("/product-categories", vendorProductController.getAllProductCategory)


router.post("/:proId/product-stock-add-req", verifyAccountKyc, vendorProductController.productAccessRequestByVender)


router.get("/myproducts/:reqId", vendorProductController.getMyProductStockById)

// router.post("/:reqId", verifyAccountKyc, vendorProductController.isSuspendProductStock)

router.post("/:reqId/update-stock", verifyAccountKyc, vendorProductController.stockEditById)

router.delete("/:reqId", verifyAccountKyc, vendorProductController.deleteProductStock)

router.get("/:proId", vendorProductController.getProductsByID)
















export default router
