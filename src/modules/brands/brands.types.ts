import { Brand } from './entities/brand.entity';

/**
 * Brand entity type from database
 */
export type BrandEntity = Brand;

/**
 * Brand with product count
 */
export interface BrandWithProductCount extends Brand {
  product_count: number | string;
}

/**
 * Brand statistics
 */
export interface BrandStats {
  total_products: number | string;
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
 * Product count result
 */
export interface CountResult {
  count: string | number;
}

/**
 * Brand dependencies
 */
export interface BrandDependencies {
  totalProducts: number;
  activeProducts: number;
}

/**
 * Dependencies check result from database
 */
export interface DependenciesResult {
  total: string | number;
  active: string | number;
}

/**
 * Brand existence check
 */
export interface BrandExistence {
  exists: boolean;
  id?: number;
  title?: string;
}

/**
 * Brand with stats response
 */
export interface BrandWithStats {
  brand: BrandEntity;
  total_products: number | string;
  active_products: number | string;
}

/**
 * Can delete response
 */
export interface CanDeleteResponse {
  canDelete: boolean;
  brand: BrandEntity;
  dependencies: BrandDependencies;
}
