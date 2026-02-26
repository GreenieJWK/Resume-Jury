const API_URL = ""

export async function apiFetch<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    })

    if (!response.ok) throw new Error(`Request failed: ${response.statusText}`)

    return await response.json()
}