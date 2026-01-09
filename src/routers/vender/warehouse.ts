
import express from "express"
const router = express.Router()
import { warehouseController } from "../../controllers/vender/warehouseController"





router.post("/", warehouseController.createWarehouse);
router.get("/", warehouseController.getWarehousesByVendorId);
router.get("/all", warehouseController.getAllwarehouse);
router.get("/:warehouseId", warehouseController.getWarehouseById);
router.put("/:warehouseId", warehouseController.updateWarehouseById);
router.patch("/:warehouseId/suspend", warehouseController.toggleSuspendWarehouseById);
router.delete("/:warehouseId", warehouseController.deleteWarehouseById);
router.put("/:warehouseId/add-product", warehouseController.attachProductToWarehouse);
router.get("/:warehouseId/products", warehouseController.getProductsByWarehouseId);
router.patch("/:warehouseId/update-stock", warehouseController.updateProductStockInWarehouse)
router.patch("/:warehouseId/update-status", warehouseController.updateProductStatusInWarehouse)





export default router

