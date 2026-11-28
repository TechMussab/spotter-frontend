/**
 * API client for the Weather-Aware Truck Routing backend.
 * Uses environment variable for API base URL with fallback to localhost.
 */

import type { AnalyzeRequest, AnalyzeResponse, ApiError } from '../types/routing';

// Use environment variable with fallback for local development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

/**
 * Custom error class for API errors.
 */
export class RoutingApiError extends Error {
  public details?: Record<string, string[]>;
  public statusCode?: number;
  public errorType?: string;

  constructor(
    message: string, 
    statusCode?: number, 
    details?: Record<string, string[]>,
    errorType?: string
  ) {
    super(message);
    this.name = 'RoutingApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.errorType = errorType;
  }

  toApiError(): ApiError {
    return {
      message: this.message,
      details: this.details,
    };
  }

  /**
   * Check if error is due to service unavailability (502).
   */
  isServiceUnavailable(): boolean {
    return this.statusCode === 502 || this.errorType === 'service_unavailable';
  }

  /**
   * Check if error is a validation error (400).
   */
  isValidationError(): boolean {
    return this.statusCode === 400 || this.errorType === 'validation_error';
  }
}

/**
 * Check API health status.
 */
export async function checkHealth(): Promise<{ status: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/health/`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new RoutingApiError('API health check failed', response.status);
    }
    
    return response.json();
  } catch (error) {
    if (error instanceof RoutingApiError) {
      throw error;
    }
    throw new RoutingApiError('Unable to connect to API');
  }
}

/**
 * Analyze routes between origin and destination with weather risk assessment.
 * 
 * @param request - The route analysis request parameters
 * @returns The analyzed routes with risk scoring and recommendations
 * @throws RoutingApiError if the request fails
 */
export async function analyzeRoutes(request: AnalyzeRequest): Promise<AnalyzeResponse> {
  let response: Response;
  
  try {
    response = await fetch(`${API_BASE_URL}/routes/analyze/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(request),
    });
  } catch (error) {
    // Network error
    throw new RoutingApiError(
      'Unable to connect to the routing service. Please check your connection and try again.'
    );
  }

  let data: Record<string, unknown>;
  try {
    data = await response.json();
  } catch {
    throw new RoutingApiError(
      'Invalid response from server',
      response.status
    );
  }

  if (!response.ok) {
    const errorMessage = (data.error as string) || (data.message as string) || 'Failed to analyze routes';
    const errorType = data.error_type as string | undefined;
    const details = data.details as Record<string, string[]> | undefined;
    
    // Handle specific error types
    if (response.status === 502 || errorType === 'service_unavailable') {
      throw new RoutingApiError(
        'External routing or weather service temporarily unavailable. Please try again in a few moments.',
        response.status,
        details,
        errorType
      );
    }
    
    if (response.status === 400 || errorType === 'validation_error') {
      throw new RoutingApiError(
        errorMessage,
        response.status,
        details,
        errorType
      );
    }
    
    throw new RoutingApiError(errorMessage, response.status, details, errorType);
  }

  return data as unknown as AnalyzeResponse;
}

/**
 * Format a datetime-local input value to ISO 8601 string.
 */
export function formatDateTimeForApi(dateTimeLocal: string): string {
  // datetime-local gives us "YYYY-MM-DDTHH:mm"
  // We need to convert to full ISO 8601
  const date = new Date(dateTimeLocal);
  return date.toISOString();
}

/**
 * Get a default departure time (tomorrow at 8 AM local time).
 */
export function getDefaultDepartureTime(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(8, 0, 0, 0);
  
  // Format for datetime-local input: "YYYY-MM-DDTHH:mm"
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  const hours = String(tomorrow.getHours()).padStart(2, '0');
  const minutes = String(tomorrow.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Get the maximum allowed departure time (7 days from now).
 */
export function getMaxDepartureTime(): string {
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 7);
  maxDate.setHours(23, 59, 0, 0);
  
  const year = maxDate.getFullYear();
  const month = String(maxDate.getMonth() + 1).padStart(2, '0');
  const day = String(maxDate.getDate()).padStart(2, '0');
  const hours = String(maxDate.getHours()).padStart(2, '0');
  const minutes = String(maxDate.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
