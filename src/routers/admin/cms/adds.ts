


import express from "express"
const router = express.Router()
import { addController } from "../../../controllers/admin/cms/addsController"


router.post("/", addController.createAdds)
router.get("/", addController.getAdds)
router.get("/:id", addController.getAddById)
router.delete("/:id", addController.deleteAdd)
router.patch("/:id", addController.UpdateStatus)






export default router