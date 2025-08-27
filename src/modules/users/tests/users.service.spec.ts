import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from '../users.service';
import { UserRepository } from '../user.repository';
import { UserQueryRepository } from '../user-query.repository';
import { User } from '../entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: UserRepository;
  let userQueryRepository: UserQueryRepository;

  const mockUser: User = {
    id: 1,
    login: 'testuser',
    password: 'hashedpassword',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUserRepository = {
    findById: jest.fn(),
    findByLogin: jest.fn(),
    create: jest.fn(),
    exists: jest.fn(),
    existsByLogin: jest.fn(),
  };

  const mockUserQueryRepository = {
    findByLoginWithDetails: jest.fn(),
    findByIdWithDetails: jest.fn(),
    findAllUsers: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: UserQueryRepository,
          useValue: mockUserQueryRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userRepository = module.get<UserRepository>(UserRepository);
    userQueryRepository = module.get<UserQueryRepository>(UserQueryRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getByLogin', () => {
    it('should return a user by login', async () => {
      mockUserQueryRepository.findByLoginWithDetails.mockResolvedValue(mockUser);

      const result = await service.getByLogin('testuser');

      expect(result).toEqual(mockUser);
      expect(userQueryRepository.findByLoginWithDetails).toHaveBeenCalledWith('testuser');
    });

    it('should throw NotFoundException when user not found', async () => {
      mockUserQueryRepository.findByLoginWithDetails.mockResolvedValue(null);

      await expect(service.getByLogin('nonexistent')).rejects.toThrow(
        new NotFoundException('User with login "nonexistent" not found'),
      );
    });
  });

  describe('getById', () => {
    it('should return a user by id', async () => {
      mockUserQueryRepository.findByIdWithDetails.mockResolvedValue(mockUser);

      const result = await service.getById(1);

      expect(result).toEqual(mockUser);
      expect(userQueryRepository.findByIdWithDetails).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when user not found', async () => {
      mockUserQueryRepository.findByIdWithDetails.mockResolvedValue(null);

      await expect(service.getById(999)).rejects.toThrow(
        new NotFoundException('User with ID 999 not found'),
      );
    });
  });

  describe('createUser', () => {
    const createUserData = {
      login: 'newuser',
      password: 'password123',
    };

    it('should create a user when login is available', async () => {
      mockUserRepository.findByLogin.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      const result = await service.createUser(createUserData);

      expect(result).toEqual(mockUser);
      expect(userRepository.findByLogin).toHaveBeenCalledWith('newuser');
      expect(userRepository.create).toHaveBeenCalledWith(createUserData);
    });

    it('should throw NotFoundException when login already exists', async () => {
      mockUserRepository.findByLogin.mockResolvedValue(mockUser);

      await expect(service.createUser(createUserData)).rejects.toThrow(
        new NotFoundException('User with login "newuser" already exists'),
      );

      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getAllUsers', () => {
    it('should return all users', async () => {
      const mockUsers = [mockUser];
      mockUserQueryRepository.findAllUsers.mockResolvedValue(mockUsers);

      const result = await service.getAllUsers();

      expect(result).toEqual(mockUsers);
      expect(userQueryRepository.findAllUsers).toHaveBeenCalled();
    });
  });
});