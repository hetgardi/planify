import { ConflictException } from "../../../common/helpers/response/http-exception";
import { SectionRepository } from "../repository/sections.repository";
import { CreateSection, Section, UpdateSection } from "../interfaces/sections.interface";
import { use } from "passport";
import TaskRepository from "../../tasks/repository/tasks.repository";

export class SectionService {
    private sectionRepository: SectionRepository;
    private taskRepository: TaskRepository;

    constructor() {
        this.sectionRepository = new SectionRepository();
        this.taskRepository = new TaskRepository();
    }

    public async createSection(sectionData: CreateSection, user_id: number): Promise<Section> {
        // check if user has permission to create section in the project
        // has to project member,has permission to workspace:section:create
        console.log("section data is", sectionData);
        console.log("user id is", user_id, "project id is", sectionData.project_id);
        const project = await this.taskRepository.isUserInvitedToProject(user_id, sectionData.project_id);
        console.log('project bool', project);
        
        if (!project) {
            throw new ConflictException('You are not a member of this project');
        }
        // const isAuthorized = await this.sectionRepository.checkUserPermission(user_id, sectionData.project_id);
        // if (!isAuthorized) {
        //     throw new ConflictException('User does not have permission to create section in this project');
        // }
        const existingSection = await this.sectionRepository.findOneByName(sectionData.name,sectionData.project_id);
        if (existingSection) {
            throw new ConflictException('A section with this name already exists');
        }
        return await this.sectionRepository.create(sectionData);
    }

    public async showSection(id: number): Promise<Section> {
        const section = await this.sectionRepository.findById(id);
        if (!section) {
            throw new ConflictException('Section not found');
        }
        return section;
    }

    public async getSectionsByProjectId(projectId: number): Promise<Section[]> {
        const sections = await this.sectionRepository.findByProjectId(projectId);
        if (!sections || sections.length === 0) {
            throw new ConflictException('No sections found for this project');
        }
        return sections;
    }

    public async updateSection(id: number, sectionData: UpdateSection,user_id: number): Promise<Section> {
        // const name = sectionData.name || (await this.sectionRepository.findById(id)).name;
        // const existingSection = await this.sectionRepository.findOneByName(name);
        // if (existingSection && existingSection.id !== id) {
        //     throw new ConflictException('A section with this name already exists');
        // }

        // check if user is part of the project has permission to update section in the project

        // const project = await this.taskRepository.isUserInvitedToProject(user_id, sectionData.project_id);
        // console.log('project bool', project);
        
        // if (!project) {
        //     throw new ConflictException('You are not a member of this project');
        // }
        // const isAuthorized = await this.sectionRepository.checkUserPermission(user_id, sectionData.project_id);
        // if (!isAuthorized) {
        //     throw new ConflictException('User does not have permission to create section in this project');
        // }

        const section = await this.sectionRepository.findById(id);

        if (!section) {
            throw new ConflictException('Section not found');
        }

        if (sectionData.name === section.name && sectionData.display_order === section.display_order && sectionData.color === section.color) {
            throw new ConflictException('No changes detected');
        }
        console.log("section data name is", sectionData.name, "section name is", section.name);
        console.log(sectionData.name === section.name);
        if(sectionData.name) {  
            const existingSection = await this.sectionRepository.findOneByName(sectionData.name, section.project_id);
            if (existingSection) {
                throw new ConflictException('A section with this name already exists');
            }
        }
        return await this.sectionRepository.update(id, sectionData);
    }

    public async deleteSection(id: number): Promise<void> {
        const section = await this.sectionRepository.findById(id);
        if (!section) {
            throw new ConflictException('Section not found');
        }
        await this.sectionRepository.delete(id);
    }
}
