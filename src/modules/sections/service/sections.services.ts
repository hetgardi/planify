import { ConflictException } from "../../../common/helpers/response/http-exception";
import { SectionRepository } from "../repository/sections.repository";
import { CreateSection, Section, UpdateSection } from "../interfaces/sections.interface";

export class SectionService {
    private sectionRepository: SectionRepository;

    constructor() {
        this.sectionRepository = new SectionRepository();
    }

    public async createSection(sectionData: CreateSection): Promise<Section> {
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

    public async updateSection(id: number, sectionData: UpdateSection): Promise<Section> {
        // const name = sectionData.name || (await this.sectionRepository.findById(id)).name;
        // const existingSection = await this.sectionRepository.findOneByName(name);
        // if (existingSection && existingSection.id !== id) {
        //     throw new ConflictException('A section with this name already exists');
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
