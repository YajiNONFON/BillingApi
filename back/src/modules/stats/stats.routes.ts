import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { statsService } from "./stats.service";

const router = Router();

router.get("/summary", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(200).json(await statsService.summary(req.user!.userId));
  } catch (error) {
    next(error);
  }
});

export default router;
