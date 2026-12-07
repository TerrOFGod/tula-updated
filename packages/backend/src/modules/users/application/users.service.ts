import { Injectable, ConflictException } from '@nestjs/common';
import { UserRepository } from '../infrastructure/user.repository';
import { User } from '../../../database/entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
  ) {}

  async findByEmail(email: string): Promise<User | undefined> {
    const user = await this.userRepository.findByEmail(email);
    return user || undefined;
  }

  async findById(id: string): Promise<User | undefined> {
    const user = await this.userRepository.findById(id);
    return user || undefined;
  }

  async existsByEmail(email: string): Promise<boolean> {
    return this.userRepository.existsByEmail(email);
  }

  async create(email: string, pass: string, name?: string): Promise<User> {
    const existing = await this.userRepository.existsByEmail(email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    try {
      const user = await this.userRepository.save({
        email,
        password: pass,
        name,
      });

      // Return user without password
      const { password, ...result } = user;
      return result as User;
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new ConflictException('User with this email already exists');
      }
      throw err;
    }
  }
}
