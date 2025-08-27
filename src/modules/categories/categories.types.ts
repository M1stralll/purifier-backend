import { Category } from './entities/category.entity';

/**
 * Category entity type from database
 */
export type CategoryEntity = Category;

/**
 * SubCategory type
 */
export interface SubCategoryData {
  id: number;
  title: string;
  description?: string;
  slug: string;
  categoryId: number;
  image?: string;
}

/**
 * Category with subcategories and product count
 */
export interface CategoryWithDetailsData {
  id: number;
  title: string;
  image: string;
  slug: string;
  subCategories: SubCategoryData[] | null;
  totalProductsCount?: string | number;
}

/**
 * Category statistics
 */
export interface CategoryStats {
  total_products: number | string;
  total_subcategories: number | string;
  active_products: number | string;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

/**
 * Count result
 */
export interface CountResult {
  count: string | number;
}

/**
 * Category dependencies
 */
export interface CategoryDependencies {
  totalProducts: number;
  activeProducts: number;
  totalSubCategories: number;
}

/**
 * Can delete response
 */
export interface CanDeleteResponse {
  canDelete: boolean;
  category: CategoryEntity;
  dependencies: CategoryDependencies;
}

/**
 * Category with product count
 */
export interface CategoryWithProductCount extends Category {
  product_count: number | string;
  subcategory_count: number | string;
}
