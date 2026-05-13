// Re-export configuration from centralized config file
export {
  DATA_SOURCE,
  getDataSource,
  type DataSource,
  type ServiceResponse,
  handleServiceError,
  type PaginationOptions,
  type PaginatedResponse
} from './config';