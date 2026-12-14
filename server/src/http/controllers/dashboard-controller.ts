import type { NextFunction, Request, Response } from "express";
import type { DashboardService } from "../../application/dashboard-service.js";

export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  show = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dashboard = await this.dashboard.getForCreator(req.user!.id);
      res.json({ dashboard });
    } catch (error) {
      next(error);
    }
  };
}
