import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
	healthcheck,
} from "../controllers/healthcheck.controller.js";

const healthcheckRouter = Router();

healthcheckRouter.get("/", authMiddleware, healthcheck);

export default healthcheckRouter;
