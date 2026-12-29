import { CreditStatus } from '@co2-marketplace/shared';
import { CreditRepository as ICreditRepository, Credit } from '@co2-marketplace/domain';
import { prisma } from './prisma';

function mapCredit(row: any): Credit {
  return {
    id: row.id,
    projectId: row.projectId,
    tokenId: row.tokenId ?? undefined,
    amount: row.amount,
    status: row.status as CreditStatus,
    ownerId: row.ownerId,
    mintTxHash: row.mintTxHash ?? undefined,
    mintedAt: row.mintedAt ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class CreditRepository implements ICreditRepository {
  async findById(id: string): Promise<Credit | null> {
    const credit = await prisma.carbonCredit.findUnique({ where: { id } });
    return credit ? mapCredit(credit) : null;
  }

  async findByProjectId(projectId: string): Promise<Credit[]> {
    const credits = await prisma.carbonCredit.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
    return credits.map(mapCredit);
  }

  async findByOwnerId(ownerId: string): Promise<Credit[]> {
    const credits = await prisma.carbonCredit.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });
    return credits.map(mapCredit);
  }

  async create(credit: Omit<Credit, 'id' | 'createdAt' | 'updatedAt'>): Promise<Credit> {
    const created = await prisma.carbonCredit.create({
      data: {
        projectId: credit.projectId,
        tokenId: credit.tokenId ?? null,
        amount: credit.amount,
        status: credit.status as any,
        ownerId: credit.ownerId,
        mintTxHash: credit.mintTxHash ?? null,
        mintedAt: credit.mintedAt ?? null,
      },
    });
    return mapCredit(created);
  }

  async update(id: string, data: Partial<Credit>): Promise<Credit> {
    const updated = await prisma.carbonCredit.update({
      where: { id },
      data: {
        ...(data.tokenId !== undefined && { tokenId: data.tokenId ?? null }),
        ...(data.amount !== undefined && { amount: data.amount }),
        ...(data.status !== undefined && { status: data.status as any }),
        ...(data.ownerId !== undefined && { ownerId: data.ownerId }),
        ...(data.mintTxHash !== undefined && { mintTxHash: data.mintTxHash ?? null }),
        ...(data.mintedAt !== undefined && { mintedAt: data.mintedAt ?? null }),
      },
    });
    return mapCredit(updated);
  }

  async delete(id: string): Promise<void> {
    await prisma.carbonCredit.delete({ where: { id } });
  }
}
