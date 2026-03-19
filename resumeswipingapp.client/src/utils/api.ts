const API_URL = '';

// Supported response payload handling for the API helper.
type ApiResponseType = 'json' | 'text' | 'blob' | 'void';

// Request options passed to the API helper.
// responseType controls how a successful response body is parsed.
type ApiOptions = RequestInit & {
    responseType?: ApiResponseType;
};

// Standardized HTTP error for failed API calls.
// Includes status information and optional raw response body for troubleshooting.
export class ApiError extends Error {
    status: number;
    statusText: string;
    responseBody?: string;

    constructor(status: number, statusText: string, responseBody?: string) {
        super(`Request failed (${status}): ${statusText}`);
        this.name = 'ApiError';
        this.status = status;
        this.statusText = statusText;
        this.responseBody = responseBody;
    }
}

// Core request function used by apiFetch.
// Applies default method/headers.
// Sends cookies via credentials: 'include'.
// Throws ApiError.
// Parses response according to responseType.
async function request<T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const method = (options.method ?? 'GET').toUpperCase();
    const headers = new Headers(options.headers);
    const hasBody = options.body !== undefined && options.body !== null;
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

    // Only set JSON content type for non-FormData requests with a body.
    // FormData must allow the browser to generate the multipart boundary.
    if (hasBody && !isFormData && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        method,
        credentials: 'include',
        headers
    });

    // Normalize non-success responses into a typed error.
    if (!response.ok) {
        let responseBody: string | undefined;

        try {
            responseBody = await response.text();
        } catch {
            responseBody = undefined;
        }

        throw new ApiError(response.status, response.statusText, responseBody);
    }

    const responseType = options.responseType ?? 'json';

    // No payload expected.
    if (responseType === 'void' || response.status === 204) {
        return undefined as T;
    }

    if (responseType === 'text') {
        return await response.text() as T;
    }

    if (responseType === 'blob') {
        return await response.blob() as T;
    }

    // Default response parsing.
    return await response.json() as T;
}

// Public API helper for typed endpoint calls.
export function apiFetch<T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    return request<T>(endpoint, options);
}