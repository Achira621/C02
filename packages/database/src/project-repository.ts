import { Project, ProjectStatus } from '@co2-marketplace/shared';
import {
  ProjectRepository as IProjectRepository,
  DocumentRepository as IDocumentRepository,
  ValidationRepository as IValidationRepository,
  ProjectDocument,
  ValidationRecord,
} from '@co2-marketplace/domain';
import { prisma } from './prisma';

function mapProject(row: any): Project {
  return {
    id: row.id,
    msmeId: row.msmeId,
    title: row.title,
    description: row.description,
    methodology: row.methodology,
    estimatedCredits: row.estimatedCredits,
    status: row.status as ProjectStatus,
    ipfsHash: row.ipfsHash ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapDocument(row: any): ProjectDocument {
  return {
    id: row.id,
    projectId: row.projectId,
    documentType: row.documentType,
    ipfsHash: row.ipfsHash,
    uploadedAt: row.uploadedAt,
  };
}

function mapValidation(row: any): ValidationRecord {
  return {
    id: row.id,
    projectId: row.projectId,
    validatorId: row.validatorId,
    status: row.status,
    comments: row.comments ?? undefined,
    validatedAt: row.validatedAt ?? undefined,
  };
}

export class ProjectRepository implements IProjectRepository {
  async findById(id: string): Promise<Project | null> {
    const project = await prisma.project.findUnique({ where: { id } });
    return project ? mapProject(project) : null;
  }

  async findByMsmeId(msmeId: string): Promise<Project[]> {
    const projects = await prisma.project.findMany({
      where: { msmeId },
      orderBy: { createdAt: 'desc' },
    });
    return projects.map(mapProject);
  }

  async findByStatus(status: ProjectStatus): Promise<Project[]> {
    const projects = await prisma.project.findMany({
      where: { status: status as any },
      orderBy: { createdAt: 'desc' },
    });
    return projects.map(mapProject);
  }

  async findAll(): Promise<Project[]> {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return projects.map(mapProject);
  }

  async create(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const created = await prisma.project.create({
      data: {
        msmeId: project.msmeId,
        title: project.title,
        description: project.description,
        methodology: project.methodology,
        estimatedCredits: project.estimatedCredits,
        status: project.status as any,
        ipfsHash: project.ipfsHash ?? null,
      },
    });
    return mapProject(created);
  }

  async update(id: string, data: Partial<Project>): Promise<Project> {
    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.methodology !== undefined && { methodology: data.methodology }),
        ...(data.estimatedCredits !== undefined && { estimatedCredits: data.estimatedCredits }),
        ...(data.status !== undefined && { status: data.status as any }),
        ...(data.ipfsHash !== undefined && { ipfsHash: data.ipfsHash ?? null }),
      },
    });
    return mapProject(updated);
  }

  async delete(id: string): Promise<void> {
    await prisma.project.delete({ where: { id } });
  }
}

export class DocumentRepository implements IDocumentRepository {
  async create(document: Omit<ProjectDocument, 'id' | 'uploadedAt'>): Promise<ProjectDocument> {
    const created = await prisma.projectDocument.create({
      data: {
        projectId: document.projectId,
        documentType: document.documentType as any,
        ipfsHash: document.ipfsHash,
      },
    });
    return mapDocument(created);
  }

  async findByProjectId(projectId: string): Promise<ProjectDocument[]> {
    const docs = await prisma.projectDocument.findMany({
      where: { projectId },
      orderBy: { uploadedAt: 'desc' },
    });
    return docs.map(mapDocument);
  }

  async delete(id: string): Promise<void> {
    await prisma.projectDocument.delete({ where: { id } });
  }
}

export class ValidationRepository implements IValidationRepository {
  async create(validation: Omit<ValidationRecord, 'id' | 'validatedAt'>): Promise<ValidationRecord> {
    const created = await prisma.validationRecord.create({
      data: {
        projectId: validation.projectId,
        validatorId: validation.validatorId,
        status: validation.status as any,
        comments: validation.comments ?? null,
      },
    });
    return mapValidation(created);
  }

  async findByProjectId(projectId: string): Promise<ValidationRecord[]> {
    const rows = await prisma.validationRecord.findMany({
      where: { projectId },
      orderBy: { validatedAt: 'desc' },
    });
    return rows.map(mapValidation);
  }

  async findByValidatorId(validatorId: string): Promise<ValidationRecord[]> {
    const rows = await prisma.validationRecord.findMany({
      where: { validatorId },
      orderBy: { validatedAt: 'desc' },
    });
    return rows.map(mapValidation);
  }

  async update(id: string, data: Partial<ValidationRecord>): Promise<ValidationRecord> {
    const updated = await prisma.validationRecord.update({
      where: { id },
      data: {
        ...(data.status !== undefined && { status: data.status as any }),
        ...(data.comments !== undefined && { comments: data.comments ?? null }),
      },
    });
    return mapValidation(updated);
  }
}
