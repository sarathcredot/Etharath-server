


import express from "express"
const router = express.Router()
import { adminUserController } from "../../controllers/admin/userController"
import { adminKycController } from "../../controllers/admin/kycController"

import { adminUpdateUserSchema } from "../../schema.ts/admin/userSchema"
import { UserRegisterSchema, getAllUsersSchema } from "../../schema.ts/auth"
import { validation, validationForGet } from "../../utils/validation"



// get all users
router.get("/", validationForGet(getAllUsersSchema), adminUserController.getAllUsers)
router.get("/deleted-users", validationForGet(getAllUsersSchema), adminUserController.getAllDeletedUsers)


// create user [vendor, retailer]
router.post("/", adminUserController.createAUser)
router.get("/:id", adminUserController.getUserById)
router.put("/:id", adminUserController.updateUserById)
router.delete("/:id", adminUserController.deleteUserById)
router.put("/issuspend/:id", adminUserController.isSuspendUserById)
router.delete("/:id/delete-agent", adminUserController.deleteAgent)



// kyc details

router.get("/:id/kyc-details", adminKycController.getUserKycDetails)

router.post("/:id/create-kyc", adminKycController.createUserKycDetails)

router.put("/:id/update-kyc", adminKycController.updateUserKycDetails)

router.put("/:id/verify-kyc", adminKycController.kycVerification)

router.delete("/:id/kyc-delete", adminKycController.deleteUserKycDetails)




// preference / priority management

router.get("/:id/priority", adminUserController.getPriority)
router.put("/:id/priority/", adminUserController.updatePriority)



router.get("/vendor/:id/all-stocks", adminUserController.getVendorAllStocks)
router.get("/vendor/:id/all-orders", adminUserController.getVendorAllOrders)
router.get("/vendor/:id/all-claims", adminUserController.getVendorUnderAllClaim)
router.get("/vendor/:id/all-customers", adminUserController.getCustomersByVendor)
router.get("/vendor/:id/sales-agents", adminUserController.getVendorUnderAllSalesAgent)
router.get("/vendor/:id/warehouse", adminUserController.getVendorAllWarehouse)
router.post("/vendor/:id/warehouse", adminUserController.createAWarehouse)
router.get("/vendor/:id/warehouse/:warehouseId", adminUserController.getWarehouseDetailsById)
router.put("/vendor/:id/warehouse/:warehouseId", adminUserController.updateWarehouseById)
router.put("/vendor/:id/warehouse/:warehouseId/issuspend", adminUserController.toggleSuspendWarehouseById)
router.delete("/vendor/:id/warehouse/:warehouseId", adminUserController.deleteWarehouseById)


router.get("/retailer/:id/all-orders", adminUserController.getRetailerAllOrders)
router.get("/retailer/:id/all-claims", adminUserController.getRetailerUnderAllClaim)


router.get("/sales-agent/:id/all-orders", adminUserController.getSalesAgentAssignedAllOrders)
router.get("/sales-agent/:id/all-claims", adminUserController.getSalesAgentAssignedAllClaims)
router.get("/sales-agent/:id/all-targets", adminUserController.getSalesAgentTarget)






export default router;