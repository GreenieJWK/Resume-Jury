const API_URL = '';

type ApiResponseType = 'json' | 'text' | 'blob' | 'void';

type ApiOptions = RequestInit & {
    responseType?: ApiResponseType;
};

async function request<T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const method = (options.method ?? 'GET').toUpperCase();

    const headers = new Headers(options.headers);

    if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        method,
        credentials: 'include',
        headers
    });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status}): ${response.statusText}`);
    }

    const responseType = options.responseType ?? 'json';

    if (responseType === 'void' || response.status === 204) {
        return undefined as T;
    }

    if (responseType === 'text') {
        return await response.text() as T;
    }

    if (responseType === 'blob') {
        return await response.blob() as T;
    }

    return await response.json() as T;
}

export function apiFetch<T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    return request<T>(endpoint, options);
}