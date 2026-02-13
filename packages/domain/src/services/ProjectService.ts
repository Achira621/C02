import { v4 as uuidv4 } from 'uuid';
import { ProjectStatus, UserRole } from '@co2-marketplace/shared';

export interface Project {
  id: string;
  msmeId: string;
  title: string;
  description: string;
  methodology: string;
  estimatedCredits: number;
  status: ProjectStatus;
  ipfsHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  documentType: string;
  ipfsHash: string;
  uploadedAt: Date;
}

export interface ValidationRecord {
  id: string;
  projectId: string;
  validatorId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  comments?: string;
  validatedAt: Date;
}

export interface CreateProjectRequest {
  msmeId: string;
  title: string;
  description: string;
  methodology: string;
  estimatedCredits: number;
  documents: Array<{ type: string; ipfsHash: string }>;
}

export interface SubmitProjectRequest {
  projectId: string;
  msmeId: string;
}

export interface AssignValidatorRequest {
  projectId: string;
  validatorId: string;
}

export interface ValidationRequest {
  projectId: string;
  validatorId: string;
  status: 'APPROVED' | 'REJECTED';
  comments?: string;
}

export interface ProjectRepository {
  findById(id: string): Promise<Project | null>;
  findByMsmeId(msmeId: string): Promise<Project[]>;
  findByStatus(status: ProjectStatus): Promise<Project[]>;
  create(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project>;
  update(id: string, data: Partial<Project>): Promise<Project>;
  delete(id: string): Promise<void>;
}

export interface DocumentRepository {
  create(document: Omit<ProjectDocument, 'id' | 'uploadedAt'>): Promise<ProjectDocument>;
  findByProjectId(projectId: string): Promise<ProjectDocument[]>;
  delete(id: string): Promise<void>;
}

export interface ValidationRepository {
  create(validation: Omit<ValidationRecord, 'id' | 'validatedAt'>): Promise<ValidationRecord>;
  findByProjectId(projectId: string): Promise<ValidationRecord[]>;
  findByValidatorId(validatorId: string): Promise<ValidationRecord[]>;
  update(id: string, data: Partial<ValidationRecord>): Promise<ValidationRecord>;
}

export interface StorageAdapter {
  uploadDocument(file: Buffer, filename: string): Promise<string>;
  getDocument(hash: string): Promise<Buffer>;
}

export class ProjectService {
  constructor(
    private projectRepository: ProjectRepository,
    private documentRepository: DocumentRepository,
    private validationRepository: ValidationRepository,
    private storageAdapter: StorageAdapter
  ) {}

  async createProject(request: CreateProjectRequest): Promise<Project> {
    // Validate request
    if (request.estimatedCredits <= 0) {
      throw new Error('Estimated credits must be greater than 0');
    }

    if (!request.title || !request.description || !request.methodology) {
      throw new Error('Title, description, and methodology are required');
    }

    // Create project
    const project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
      msmeId: request.msmeId,
      title: request.title,
      description: request.description,
      methodology: request.methodology,
      estimatedCredits: request.estimatedCredits,
      status: ProjectStatus.DRAFT
    };

    const createdProject = await this.projectRepository.create(project);

    // Upload documents if provided
    if (request.documents && request.documents.length > 0) {
      for (const doc of request.documents) {
        await this.documentRepository.create({
          projectId: createdProject.id,
          documentType: doc.type,
          ipfsHash: doc.ipfsHash
        });
      }
    }

    return createdProject;
  }

  async submitProject(request: SubmitProjectRequest): Promise<Project> {
    // Get project
    const project = await this.projectRepository.findById(request.projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Validate ownership
    if (project.msmeId !== request.msmeId) {
      throw new Error('Not authorized to submit this project');
    }

    // Validate status
    if (project.status !== ProjectStatus.DRAFT) {
      throw new Error('Project can only be submitted from DRAFT status');
    }

    // Check if project has required documents
    const documents = await this.documentRepository.findByProjectId(request.projectId);
    if (documents.length === 0) {
      throw new Error('Project must have at least one document to be submitted');
    }

    // Update project status
    const updatedProject = await this.projectRepository.update(request.projectId, {
      status: ProjectStatus.SUBMITTED
    });

    return updatedProject;
  }

  async assignValidator(request: AssignValidatorRequest): Promise<void> {
    // Get project
    const project = await this.projectRepository.findById(request.projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Validate status
    if (project.status !== ProjectStatus.SUBMITTED) {
      throw new Error('Validator can only be assigned to submitted projects');
    }

    // Create validation record
    await this.validationRepository.create({
      projectId: request.projectId,
      validatorId: request.validatorId,
      status: 'PENDING'
    });

    // Update project status
    await this.projectRepository.update(request.projectId, {
      status: ProjectStatus.UNDER_REVIEW
    });
  }

  async approveProject(request: ValidationRequest): Promise<Project> {
    // Get project
    const project = await this.projectRepository.findById(request.projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Get validation record
    const validations = await this.validationRepository.findByProjectId(request.projectId);
    const validation = validations.find(v => v.validatorId === request.validatorId);
    if (!validation) {
      throw new Error('Validation record not found');
    }

    // Update validation record
    await this.validationRepository.update(validation.id, {
      status: 'APPROVED',
      comments: request.comments
    });

    // Update project status
    const updatedProject = await this.projectRepository.update(request.projectId, {
      status: ProjectStatus.APPROVED
    });

    return updatedProject;
  }

  async rejectProject(request: ValidationRequest): Promise<Project> {
    // Get project
    const project = await this.projectRepository.findById(request.projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Get validation record
    const validations = await this.validationRepository.findByProjectId(request.projectId);
    const validation = validations.find(v => v.validatorId === request.validatorId);
    if (!validation) {
      throw new Error('Validation record not found');
    }

    // Update validation record
    await this.validationRepository.update(validation.id, {
      status: 'REJECTED',
      comments: request.comments
    });

    // Update project status
    const updatedProject = await this.projectRepository.update(request.projectId, {
      status: ProjectStatus.REJECTED
    });

    return updatedProject;
  }

  async getPendingProjects(): Promise<Project[]> {
    return await this.projectRepository.findByStatus(ProjectStatus.SUBMITTED);
  }

  async getProjectsByMsme(msmeId: string): Promise<Project[]> {
    return await this.projectRepository.findByMsmeId(msmeId);
  }

  async getProjectDetails(projectId: string): Promise<{
    project: Project;
    documents: ProjectDocument[];
    validations: ValidationRecord[];
  }> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    const documents = await this.documentRepository.findByProjectId(projectId);
    const validations = await this.validationRepository.findByProjectId(projectId);

    return {
      project,
      documents,
      validations
    };
  }
}