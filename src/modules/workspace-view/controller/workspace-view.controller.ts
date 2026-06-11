import { Request, Response, NextFunction } from "express";
import path from "path";

export class WorkspaceViewController {
  // Serves the main list of workspaces
  public index = (req: Request, res: Response, next: NextFunction) => {
    //send user id with render so dashboard can send request to backend using this id
    try {
      res.render("./workspaces/index", { userId: 2 });
    } catch (error) {
      next(error);
    }
  };

  // Serves the page for a single specific workspace
  public detail = (req: Request, res: Response, next: NextFunction) => {
    try {
      res.sendFile(path.join(__dirname, "../../views/workspaces/detail.html"));
    } catch (error) {
      next(error);
    }
  };
}
