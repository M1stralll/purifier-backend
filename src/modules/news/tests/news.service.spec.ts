import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { NewsService } from '../news.service';
import NewsRepository from '../news.repository';
import { NewsQueryRepository } from '../news-query.repository';
import { NewsDto } from '../dto/news.dto';
import { News } from '../entities/news.entity';

describe('NewsService', () => {
  let service: NewsService;
  let newsRepository: NewsRepository;
  let newsQueryRepository: NewsQueryRepository;

  const mockNews: News = {
    id: 1,
    title: 'Test News',
    slug: 'test-news',
    shortDescription: 'Short description',
    description: 'Full description',
    createDate: new Date('2024-01-01'),
    withCatalogButton: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    images: [],
  };

  const mockNewsWithImages = {
    ...mockNews,
    images: ['https://example.com/image1.jpg', 'https://example.com/image2.jpg'],
  };

  const mockNewsRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findBySlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockNewsQueryRepository = {
    findAllWithImages: jest.fn(),
    findBySlugWithImages: jest.fn(),
    search: jest.fn(),
    getLatestNews: jest.fn(),
    countByDateRange: jest.fn(),
    getNewsWithCatalogButton: jest.fn(),
    checkSlugExists: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NewsService,
        {
          provide: NewsRepository,
          useValue: mockNewsRepository,
        },
        {
          provide: NewsQueryRepository,
          useValue: mockNewsQueryRepository,
        },
      ],
    }).compile();

    service = module.get<NewsService>(NewsService);
    newsRepository = module.get<NewsRepository>(NewsRepository);
    newsQueryRepository = module.get<NewsQueryRepository>(NewsQueryRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return paginated news items', async () => {
      const mockResult = {
        items: [mockNewsWithImages],
        totalCount: 10,
        hasNext: true,
      };
      mockNewsQueryRepository.findAllWithImages.mockResolvedValue(mockResult);

      const result = await service.getAll({
        page: 1,
        limit: 12,
        orderBy: 'createDate',
        sort: 'DESC',
      });

      expect(result).toEqual({
        items: [mockNewsWithImages],
        totalCount: 10,
        next: 2,
      });
      expect(newsQueryRepository.findAllWithImages).toHaveBeenCalledWith({
        page: 1,
        limit: 12,
        orderBy: 'createDate',
        sort: 'DESC',
      });
    });

    it('should return null for next when no more pages', async () => {
      const mockResult = {
        items: [mockNewsWithImages],
        totalCount: 5,
        hasNext: false,
      };
      mockNewsQueryRepository.findAllWithImages.mockResolvedValue(mockResult);

      const result = await service.getAll({ page: 1 });

      expect(result.next).toBeNull();
    });

    it('should use default values when parameters not provided', async () => {
      const mockResult = {
        items: [] as any[],
        totalCount: 0,
        hasNext: false,
      };
      mockNewsQueryRepository.findAllWithImages.mockResolvedValue(mockResult);

      await service.getAll({});

      expect(newsQueryRepository.findAllWithImages).toHaveBeenCalledWith({
        orderBy: 'createDate',
        sort: 'DESC',
        page: 1,
        limit: 12,
      });
    });
  });

  describe('getBySlug', () => {
    it('should return news by slug', async () => {
      mockNewsQueryRepository.findBySlugWithImages.mockResolvedValue(
        mockNewsWithImages,
      );

      const result = await service.getBySlug('test-news');

      expect(result).toEqual(mockNewsWithImages);
      expect(newsQueryRepository.findBySlugWithImages).toHaveBeenCalledWith(
        'test-news',
      );
    });

    it('should throw NotFoundException when news not found', async () => {
      mockNewsQueryRepository.findBySlugWithImages.mockResolvedValue(null);

      await expect(service.getBySlug('non-existent')).rejects.toThrow(
        new NotFoundException('News not found'),
      );
    });
  });

  describe('create', () => {
    it('should create news', async () => {
      const createDto: NewsDto = {
        title: 'New News',
        slug: 'new-news',
        shortDescription: 'Short',
        description: 'Description',
        createDate: '2024-01-01',
        withCatalogButton: false,
        images: ['image1.jpg', 'image2.jpg'],
      };

      mockNewsRepository.create.mockResolvedValue(mockNews);

      const result = await service.create(createDto);

      expect(result).toEqual({ success: true, id: 1 });
      expect(newsRepository.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('update', () => {
    it('should update news', async () => {
      const updateDto: NewsDto = {
        title: 'Updated News',
        slug: 'updated-news',
        shortDescription: 'Updated short',
        description: 'Updated description',
        createDate: '2024-02-01',
        withCatalogButton: true,
        images: ['new-image.jpg'],
      };

      mockNewsRepository.update.mockResolvedValue(mockNews);

      const result = await service.update(1, updateDto);

      expect(result).toEqual({ success: true });
      expect(newsRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw NotFoundException when news not found', async () => {
      const updateDto: NewsDto = {
        title: 'Updated News',
        slug: 'updated-news',
        shortDescription: 'Updated short',
        description: 'Updated description',
        createDate: '2024-02-01',
        withCatalogButton: true,
      };

      mockNewsRepository.update.mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        new NotFoundException('News not found'),
      );
    });
  });

  describe('delete', () => {
    it('should delete news', async () => {
      mockNewsRepository.delete.mockResolvedValue(true);

      await service.delete(1);

      expect(newsRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when news not found', async () => {
      mockNewsRepository.delete.mockResolvedValue(false);

      await expect(service.delete(999)).rejects.toThrow(
        new NotFoundException('News not found'),
      );
    });
  });

  describe('searchNews', () => {
    it('should return all news when search term is empty', async () => {
      const mockAllNews = [mockNews];
      mockNewsRepository.findAll.mockResolvedValue(mockAllNews);

      const result = await service.searchNews('');

      expect(result).toEqual(mockAllNews);
      expect(newsRepository.findAll).toHaveBeenCalled();
    });

    it('should search news with search term', async () => {
      const mockSearchResults = [mockNewsWithImages];
      mockNewsQueryRepository.search.mockResolvedValue(mockSearchResults);

      const result = await service.searchNews('test');

      expect(result).toEqual(mockSearchResults);
      expect(newsQueryRepository.search).toHaveBeenCalledWith('test');
    });
  });

  describe('getLatestNews', () => {
    it('should return latest news', async () => {
      const mockLatest = [mockNewsWithImages];
      mockNewsQueryRepository.getLatestNews.mockResolvedValue(mockLatest);

      const result = await service.getLatestNews(5);

      expect(result).toEqual(mockLatest);
      expect(newsQueryRepository.getLatestNews).toHaveBeenCalledWith(5);
    });
  });

  describe('getNewsWithCatalogButton', () => {
    it('should return news with catalog button', async () => {
      const mockWithButton = [mockNewsWithImages];
      mockNewsQueryRepository.getNewsWithCatalogButton.mockResolvedValue(
        mockWithButton,
      );

      const result = await service.getNewsWithCatalogButton();

      expect(result).toEqual(mockWithButton);
      expect(newsQueryRepository.getNewsWithCatalogButton).toHaveBeenCalled();
    });
  });

  describe('isSlugAvailable', () => {
    it('should return true when slug is available', async () => {
      mockNewsQueryRepository.checkSlugExists.mockResolvedValue(false);

      const result = await service.isSlugAvailable('new-slug');

      expect(result).toBe(true);
      expect(newsQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'new-slug',
        undefined,
      );
    });

    it('should return false when slug exists', async () => {
      mockNewsQueryRepository.checkSlugExists.mockResolvedValue(true);

      const result = await service.isSlugAvailable('existing-slug');

      expect(result).toBe(false);
    });

    it('should check slug with exclusion', async () => {
      mockNewsQueryRepository.checkSlugExists.mockResolvedValue(false);

      const result = await service.isSlugAvailable('test-slug', 1);

      expect(result).toBe(true);
      expect(newsQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'test-slug',
        1,
      );
    });
  });
});