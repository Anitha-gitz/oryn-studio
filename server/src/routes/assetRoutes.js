import { Router } from "express";
import {
  handleAssetUpload,
  listCustomFurniture,
  listCustomMaterials,
} from "../controllers/assetController.js";
import { uploadAsset } from "../middleware/upload.js";

const router = Router();

router.get("/furniture", listCustomFurniture);
router.get("/materials", listCustomMaterials);
router.post("/upload/:folder", uploadAsset.single("file"), handleAssetUpload);

export default router;
