


import express from "express"
const router = express.Router()
import { retailerProductController } from "../../controllers/retailer/product"




router.get("/", retailerProductController.getAllProductStock)
router.get("/search-suggestion", retailerProductController.getSearchSuggestion)
router.get("/:stockId", retailerProductController.getStockById)
router.get("/:stockId/related-stocks", retailerProductController.getRelatedStocks)



export default router


