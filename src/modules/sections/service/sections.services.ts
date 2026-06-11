import { ConflictException } from "../../../common/helpers/response/http-exception";
import {SectionRepository} from "../repository/sections.repository";
import { CreateSection, Section, UpdateSection } from "../interfaces/sections.interface";

export class SectionService {
    private sectionRepository: SectionRepository;

    constructor() {
        this.sectionRepository = new SectionRepository();
    }

    public async createSection(sectionData: CreateSection): Promise<Section> {
        const existingSection = await this.sectionRepository.findOneByName(sectionData.name);
        if (existingSection) {
            throw new ConflictException('A section with this name already exists');
        }
        return await this.sectionRepository.create(sectionData);
    }

    public async showSection(id: number): Promise<Section> {
        return await this.sectionRepository.findById(id);
    }

    public async getSectionsByProjectId(projectId: number): Promise<Section[]> {
        return await this.sectionRepository.findByProjectId(projectId);
    }

    public async updateSection(id: number, sectionData: UpdateSection): Promise<Section> {
        // const name = sectionData.name || (await this.sectionRepository.findById(id)).name;
        // const existingSection = await this.sectionRepository.findOneByName(name);
        // if (existingSection && existingSection.id !== id) {
        //     throw new ConflictException('A section with this name already exists');
        // }
        return await this.sectionRepository.update(id, sectionData);
    }

    public async deleteSection(id: number): Promise<void> {
        await this.sectionRepository.delete(id);
    }
}
