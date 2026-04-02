import { apiFetch } from '../utils/api';

type MeResponse = {
    Name?: string;
    Email?: string;
    name?: string;
    email?: string;
};

export const authService = {
    // Send Google ID token to server to create HttpOnly cookie
    async signInWithGoogle(idToken: string): Promise<void> {
        await apiFetch<void>('/api/auth/google-sign-in', {
            method: 'POST',
            body: JSON.stringify({ idToken }),
            responseType: 'void'
        });
    },

    // Send Guest login request to server to create HttpOnly cookie
    async continueAsGuest(): Promise<void> {
        await apiFetch<void>('/api/auth/guest-sign-in', {
            method: 'POST',
            body: JSON.stringify({ "temp": "test" }),
            responseType: 'void'
        });
    },

    // login to user account, creating one if not pre-existing
    async login(idToken: string): Promise<void> {
        const res = await apiFetch<void>('/api/user/login', {
            method: 'POST',
            body: JSON.stringify({ idToken }),
            responseType: 'text'
        });
        // returns the user's internal ID
        return res;
    },

    // Sign out by clearing the server-side cookie
    async signOut(): Promise<void> {
        await apiFetch<void>('/api/auth/sign-out', {
            method: 'POST',
            responseType: 'void'
        });
    },

    // Delete current user account
    async deleteAccount(): Promise<void> {
        await apiFetch<void>('/api/user/me', {
            method: 'DELETE',
            responseType: 'void'
        });
    },

    // Check authentication by querying /api/auth/me
    async isAuthenticated(): Promise<boolean> {
        try {
            await apiFetch<MeResponse>('/api/auth/me', {
                method: 'GET'
            });
            return true;
        } catch {
            return false;
        }
    },

    async updateReview() : Promise<boolean>{
        try {
            await apiFetch('/api/user/updatereview/', {
                method: 'POST'
            });
            return true;
        }
        catch {
            return false;
        }
    }
};

export default authService;