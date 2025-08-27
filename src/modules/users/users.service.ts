import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { UserQueryRepository } from './user-query.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userQueryRepository: UserQueryRepository,
  ) {}

  async getByLogin(login: string) {
    const user = await this.userQueryRepository.findByLoginWithDetails(login);
    if (!user) {
      throw new NotFoundException(`User with login "${login}" not found`);
    }
    return user;
  }

  async getById(id: number) {
    const user = await this.userQueryRepository.findByIdWithDetails(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async createUser(userData: { login: string; password: string }) {
    const existingUser = await this.userRepository.findByLogin(userData.login);
    if (existingUser) {
      throw new NotFoundException(
        `User with login "${userData.login}" already exists`,
      );
    }

    return this.userRepository.create(userData);
  }

  async getAllUsers() {
    return this.userQueryRepository.findAllUsers();
  }
}
