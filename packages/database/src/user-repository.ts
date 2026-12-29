import { User, UserRole, KycStatus } from '@co2-marketplace/shared';
import { UserRepository as IUserRepository } from '@co2-marketplace/domain';
import { prisma } from './prisma';

function mapUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role as UserRole,
    kycStatus: row.kycStatus as KycStatus,
    walletAddress: row.walletAddress ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? mapUser(user) : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? mapUser(user) : null;
  }

  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const created = await prisma.user.create({
      data: {
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role as any,
        kycStatus: user.kycStatus as any,
        walletAddress: user.walletAddress ?? null,
      },
    });
    return mapUser(created);
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(data.email !== undefined && { email: data.email }),
        ...(data.passwordHash !== undefined && { passwordHash: data.passwordHash }),
        ...(data.role !== undefined && { role: data.role as any }),
        ...(data.kycStatus !== undefined && { kycStatus: data.kycStatus as any }),
        ...(data.walletAddress !== undefined && { walletAddress: data.walletAddress ?? null }),
      },
    });
    return mapUser(updated);
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  }
}