

import express from "express"
const router = express.Router()
import { adminProductController } from "../../controllers/admin/productController"
import { validation } from "../../utils/validation"
import { productSchema } from "../../schema.ts/admin/productSchema"




router.get("/", adminProductController.getAllProducts)

router.get("/vendor-requested", adminProductController.getAllRequestedProducts)

router.get("/:proId", adminProductController.getProductsByID)

router.post("/", validation(productSchema), adminProductController.addProduct)

router.put("/:proId", validation(productSchema), adminProductController.updateProduct)

router.put("/:proId/add-to-list", adminProductController.updateProductAndAddToList)


router.delete("/:proId", adminProductController.deleteProduct)

router.put("/:proId/verify-product", adminProductController.verifyProduct)

router.put("/:proId/issuspend-product", adminProductController.isSuspendProduct)

router.get("/:proId/product-stocks", adminProductController.getAllStocksByProdectId)

router.put("/:proId/product-stock/:reqId/verify", adminProductController.verifyProductStockById)

router.put("/:proId/product-stock/:reqId/issuspend", adminProductController.isSuspendProductStock)

router.get("/:proId/product-stock/:reqId", adminProductController.getProductStockById)

router.get("/:proId/product-stock/:reqId/all-waerehouses", adminProductController.getProductStockAvailabelWaerehouse)

router.put("/:proId/product-stock/:reqId/waerehouse/:warehouseId/update-status", adminProductController.updateProductStatusInWarehouse)
router.put("/:proId/product-stock/:reqId/waerehouse/:warehouseId/update-quantity", adminProductController.updateProductStockInWarehouse)



router.post("/:proId/product-stock", adminProductController.addProductStockUserVendorId)

router.put("/:proId/product-stock/:reqId", adminProductController.stockEditById)

router.delete("/product-stock/:reqId", adminProductController.deleteProductStockByID)

router.get("/:proId/all-orders", adminProductController.getallOrderbyProductId)




















export default router