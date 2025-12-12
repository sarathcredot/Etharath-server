


import express from "express"
const router = express.Router()
import { productOfferController } from "../../controllers/vender/productOfferController"


router.post("/", productOfferController.createOffer);
router.get("/", productOfferController.getAllOffers);
router.get("/:offerId", productOfferController.getOfferById);
router.delete("/:offerId", productOfferController.deleteOffer);
router.put("/:offerId/status", productOfferController.updateStatus);


export default router;

