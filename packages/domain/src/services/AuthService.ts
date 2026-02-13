import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRole, KycStatus, User, JwtPayload } from '@co2-marketplace/shared';

export interface AuthRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface RegisterRequest extends AuthRequest {
  walletAddress?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;
  update(id: string, data: Partial<User>): Promise<User>;
  delete(id: string): Promise<void>;
}

export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private jwtSecret: string
  ) {}

  async register(request: RegisterRequest): Promise<AuthResponse> {
    // Validate request
    if (!request.email || !request.password || !request.role) {
      throw new Error('Email, password, and role are required');
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(request.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(request.password, 12);

    // Create user
    const user = {
      email: request.email,
      passwordHash,
      role: request.role,
      kycStatus: KycStatus.PENDING,
      walletAddress: request.walletAddress
    };

    const createdUser = await this.userRepository.create(user);

    // Generate JWT token
    const token = this.generateToken(createdUser);

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = createdUser as any;

    return {
      user: userResponse,
      token
    };
  }

  async login(request: LoginRequest): Promise<AuthResponse> {
    // Validate request
    if (!request.email || !request.password) {
      throw new Error('Email and password are required');
    }

    // Find user
    const user = await this.userRepository.findByEmail(request.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(request.password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = this.generateToken(user);

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = user as any;

    return {
      user: userResponse,
      token
    };
  }

  async verifyToken(token: string): Promise<JwtPayload> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as JwtPayload;
      
      // Verify user still exists
      const user = await this.userRepository.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async refreshToken(userId: string): Promise<string> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return this.generateToken(user);
  }

  async updateKycStatus(userId: string, status: KycStatus): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return await this.userRepository.update(userId, { kycStatus: status });
  }

  async updateWalletAddress(userId: string, walletAddress: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if wallet address is already in use
    const existingUser = await this.userRepository.findByEmail(walletAddress);
    if (existingUser && existingUser.id !== userId) {
      throw new Error('Wallet address already in use');
    }

    return await this.userRepository.update(userId, { walletAddress });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Update password
    await this.userRepository.update(userId, { passwordHash: newPasswordHash } as any);
  }

  async getUserProfile(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = user as any;
    return userResponse;
  }

  private generateToken(user: User): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: '24h'
    });
  }

  // Middleware for Express.js
  authMiddleware() {
    return async (req: any, res: any, next: any) => {
      try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
          return res.status(401).json({ error: 'Access denied. No token provided.' });
        }

        const decoded = await this.verifyToken(token);
        req.user = decoded;
        next();
      } catch (error) {
        res.status(401).json({ error: 'Invalid token.' });
      }
    };
  }

  // Role-based middleware
  roleMiddleware(allowedRoles: UserRole[]) {
    return (req: any, res: any, next: any) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Access denied. User not authenticated.' });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
      }

      next();
    };
  }

  // KYC status middleware
  kycMiddleware(requiredStatus: KycStatus) {
    return async (req: any, res: any, next: any) => {
      try {
        const user = await this.userRepository.findById(req.user.userId);
        if (!user) {
          return res.status(401).json({ error: 'User not found.' });
        }

        if (user.kycStatus !== requiredStatus) {
          return res.status(403).json({ 
            error: 'Access denied. KYC verification required.',
            kycStatus: user.kycStatus
          });
        }

        next();
      } catch (error) {
        res.status(500).json({ error: 'Internal server error.' });
      }
    };
  }
}