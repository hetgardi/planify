import { Request, Response, NextFunction } from "express";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { BurndownService } from "../service/burndown.service";
import { BurnMetric } from "../interfaces/burndown.interface";

const VALID_METRICS: BurnMetric[] = ["story_points", "task_count", "hours"];

export class BurndownController {
  private service: BurndownService;

  constructor() {
    this.service = new BurndownService();
  }

  // ─── GET /api/burndown/projects/:projectId ────────────────────────────────
  /**
   * Returns project-level burndown + burnup chart data.
   * Query param: ?metric=story_points|task_count|hours  (default: story_points)
   */
  getBoard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const projectId = Number(req.params.projectId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(projectId)) throw new BadRequestException("Invalid project ID");

      const rawMetric = (req.query.metric as string) || "story_points";
      const metric: BurnMetric = VALID_METRICS.includes(rawMetric as BurnMetric)
        ? (rawMetric as BurnMetric)
        : "story_points";

      const board = await this.service.getBoard(projectId, user.id, metric);

      generalResponse({
        req,
        res,
        data: board,
        message: "Burndown/burnup data fetched successfully",
      });
    } catch (err) {
      next(err);
    }
  };
}
