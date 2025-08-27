import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserQueryRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findByLoginWithDetails(login: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { login } });
  }

  async findByIdWithDetails(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async findAllUsers(): Promise<User[]> {
    return this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
  }
}
