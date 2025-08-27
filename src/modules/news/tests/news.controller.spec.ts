import { Test, TestingModule } from '@nestjs/testing';
import { NewsController } from '../news.controller';
import { NewsService } from '../news.service';
import { NewsDto } from '../dto/news.dto';

describe('NewsController', () => {
  let controller: NewsController;
  let service: NewsService;

  const mockNews = {
    id: 1,
    title: 'Test News',
    slug: 'test-news',
    shortDescription: 'Short description',
    description: 'Full description',
    createDate: new Date('2024-01-01'),
    withCatalogButton: true,
    images: ['https://example.com/image.jpg'],
  };

  const mockNewsService = {
    getAll: jest.fn(),
    getBySlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NewsController],
      providers: [
        {
          provide: NewsService,
          useValue: mockNewsService,
        },
      ],
    }).compile();

    controller = module.get<NewsController>(NewsController);
    service = module.get<NewsService>(NewsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /news', () => {
    it('should return all news with default parameters', async () => {
      const mockResult = {
        items: [mockNews],
        totalCount: 10,
        next: 2,
      };
      mockNewsService.getAll.mockResolvedValue(mockResult);

      const result = await controller.getAll('createdAt', undefined, 1, 12);

      expect(result).toEqual(mockResult);
      expect(service.getAll).toHaveBeenCalledWith({
        orderBy: 'createdAt',
        sort: 'DESC',
        page: 1,
        limit: 12,
      });
    });

    it('should handle custom parameters', async () => {
      const mockResult = {
        items: [mockNews],
        totalCount: 5,
        next: null as number | null,
      };
      mockNewsService.getAll.mockResolvedValue(mockResult);

      const result = await controller.getAll('id', 'ASC', 2, 5);

      expect(result).toEqual(mockResult);
      expect(service.getAll).toHaveBeenCalledWith({
        orderBy: 'id',
        sort: 'ASC',
        page: 2,
        limit: 5,
      });
    });

    it('should default to DESC for invalid sort parameter', async () => {
      const mockResult = {
        items: [] as any[],
        totalCount: 0,
        next: null as number | null,
      };
      mockNewsService.getAll.mockResolvedValue(mockResult);

      await controller.getAll('createDate', 'INVALID', 1, 10);

      expect(service.getAll).toHaveBeenCalledWith({
        orderBy: 'createDate',
        sort: 'DESC',
        page: 1,
        limit: 10,
      });
    });
  });

  describe('GET /news/:slug', () => {
    it('should return news by slug', async () => {
      mockNewsService.getBySlug.mockResolvedValue(mockNews);

      const result = await controller.getBySlug('test-news');

      expect(result).toEqual(mockNews);
      expect(service.getBySlug).toHaveBeenCalledWith('test-news');
    });
  });

  describe('POST /news', () => {
    it('should create news', async () => {
      const createDto: NewsDto = {
        title: 'New News',
        slug: 'new-news',
        shortDescription: 'Short',
        description: 'Description',
        createDate: '2024-01-01',
        withCatalogButton: false,
        images: ['image.jpg'],
      };

      const mockResult = { success: true, id: 1 };
      mockNewsService.create.mockResolvedValue(mockResult);

      const result = await controller.create(createDto);

      expect(result).toEqual(mockResult);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('PATCH /news/:id', () => {
    it('should update news', async () => {
      const updateDto: NewsDto = {
        title: 'Updated News',
        slug: 'updated-news',
        shortDescription: 'Updated short',
        description: 'Updated description',
        createDate: '2024-02-01',
        withCatalogButton: true,
      };

      const mockResult = { success: true };
      mockNewsService.update.mockResolvedValue(mockResult);

      const result = await controller.update(1, updateDto);

      expect(result).toEqual(mockResult);
      expect(service.update).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('DELETE /news/:id', () => {
    it('should delete news', async () => {
      mockNewsService.delete.mockResolvedValue(undefined);

      await controller.delete(1);

      expect(service.delete).toHaveBeenCalledWith(1);
    });
  });
});