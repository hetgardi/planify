import { generalResponse } from "../../../common/helpers/response/general-response";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { User } from "../../workspace/dto/workspace.dto";
import {
  Section,
  CreateSection,
  UpdateSection,
} from "../interfaces/sections.interface";
import { SectionService } from "../service/sections.services";
import { NextFunction, Request, response, Response } from "express";

export class SectionController {
  private sectionService = new SectionService();

  public createSection = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const body = req.body as CreateSection;
    if(!req.user || !req.user.id) {
      throw new BadRequestException("User not found");
    }
    const user_id = req.user.id;
    try {
      console.log("section create payload : ", body);
      const section = await this.sectionService.createSection(body,user_id);
      generalResponse({
        req,
        res,
        data: section,
        message: "Section created successfully",
        statusCode: 201,
      });
    } catch (error) {
      next(error);
    }
  };

  public getSectionById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const sectionId = Number(req.params.id);
    if (!sectionId) {
      throw new BadRequestException("Invalid section ID");
    }
    // console.log("section id get",sectionId);

    try {
      const section = await this.sectionService.showSection(sectionId);
      generalResponse({
        req,
        res,
        data: section,
        message: "Section fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };
  public getSectionsByProjectId = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const projectId = Number(req.params.projectId);
    if (!projectId) {
      throw new BadRequestException("Invalid project ID");
    }
    // console.log("project id is", projectId);

    try {
      const sections =
        await this.sectionService.getSectionsByProjectId(projectId);
      generalResponse({
        req,
        res,
        data: sections,
        message: "Sections fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  public updateSection = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const sectionId = Number(req.params.id);
    if(!req.user || !req.user.id) {
      throw new BadRequestException("User not found");
    }
    const user_id = req.user.id;
    const body = req.body as UpdateSection;
    if (!sectionId) {
      throw new BadRequestException("Invalid section ID");
    }
    try {
      const updatedSection = await this.sectionService.updateSection(
        sectionId,
        body,
        user_id
      );
      generalResponse({
        req,
        res,
        data: updatedSection,
        message: "Section updated successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  public deleteSection = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const sectionId = Number(req.params.id);
    if (!sectionId) {
      throw new BadRequestException("Invalid section ID");
    }

    try {
      await this.sectionService.deleteSection(sectionId);
      generalResponse({
        req,
        res,
        data: null,
        message: "Section deleted successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };
}
