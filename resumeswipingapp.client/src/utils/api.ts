const API_URL = "https://resumeswipingappserver20260311211930-bnhfcgh7f7dme6gf.canadacentral-01.azurewebsites.net"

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

export async function authenticatedFetch<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
    //const { authService } = await import('../services/authService') // Import authService dynamically to avoid circular dependency

    //const token = authService.getToken() // Get the token from the authService.

    //if (!token) {
    //    throw new Error('No valid token found - please login again')
    //}

    //// Make the API request with the Authorization header set to the Bearer token.
    //const response = await fetch(`${API_URL}${endpoint}`, {
    //    ...options,
    //    headers: {
    //        'Content-Type': 'application/json',
    //        ...options.headers,
    //        'Authorization': `Bearer ${token}`
    //    }
    //})

    //if (!response.ok) {
    //    if (response.status === 401) {
    //        authService.clearToken()
    //        throw new Error('Unauthorized - token may have expired')
    //    }
    //    throw new Error(`Request failed: ${response.statusText}`)
    //}

    //// Handle empty responses (204 No Content, etc.)
    //const contentType = response.headers.get('content-type')
    //if (!contentType || !contentType.includes('application/json')) {
    //    return undefined as T
    //}

    //return await response.json()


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