import express from "express"
import { protectRoute } from "../middleware/auth.middleware.js";
import { getStreamToken } from "../controllers/chat.controller.js";
import { translateText } from "../controllers/translate.controller.js";

const router = express.Router();

router.get("/token", protectRoute, getStreamToken);
router.post("/translate", protectRoute, translateText);


export default router