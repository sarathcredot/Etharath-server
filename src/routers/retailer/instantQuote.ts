

import express from "express"
const router = express.Router()
import { instantQuoteController } from "../../controllers/retailer/instantQuoteController"





router.post("/instant-quote", instantQuoteController.CreateInstantQuote)
router.post("/official-quote", instantQuoteController.CreateOfficialQuote)
router.get("/all-quotes", instantQuoteController.getAllQuotes)
router.get("/user-details", instantQuoteController.getUserDetails)




export default router