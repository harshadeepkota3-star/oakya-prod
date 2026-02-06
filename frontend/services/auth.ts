// ═══════════════════════════════════════════════════════════════════════════
// AUTH SERVICE - Client-side authentication
// ═══════════════════════════════════════════════════════════════════════════
// This is a simplified auth service. For full Firebase Auth integration,
// install firebase: npm install firebase

import { setAuthToken, clearAuth, authApi, ApiResponse } from './api';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
export interface UserInfo {
    uid: string;
    email: string;
    displayName?: string;
    role: 'customer' | 'admin';
}

interface AuthResponse {
    success: boolean;
    user?: UserInfo;
    isAdmin?: boolean;
    error?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Local Storage Keys
// ─────────────────────────────────────────────────────────────────────────────
const USER_KEY = 'oakya_user';
const ADMIN_KEY = 'oakya_admin';

// ─────────────────────────────────────────────────────────────────────────────
// Get Stored User
// ─────────────────────────────────────────────────────────────────────────────
export function getStoredUser(): UserInfo | null {
    const stored = localStorage.getItem(USER_KEY);
    if (stored) {
        try {
            return JSON.parse(stored) as UserInfo;
        } catch {
            return null;
        }
    }
    return null;
}

export function isStoredAdmin(): boolean {
    const admin = localStorage.getItem(ADMIN_KEY);
    return admin !== null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Store User
// ─────────────────────────────────────────────────────────────────────────────
function storeUser(user: UserInfo): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (user.role === 'admin') {
        localStorage.setItem(ADMIN_KEY, JSON.stringify(user));
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sign In with Email (for demo purposes - replace with Firebase in production)
// ─────────────────────────────────────────────────────────────────────────────
export async function signInWithEmail(
    email: string,
    _password: string
): Promise<AuthResponse> {
    try {
        // In production, this would use Firebase Auth
        // For now, we simulate login and check user role from backend

        // Mock token for demo (in production, get this from Firebase)
        const mockToken = btoa(`${email}:${Date.now()}`);
        setAuthToken(mockToken);

        // Fetch user info from backend
        const response = await authApi.getCurrentUser();

        if (!response.success) {
            // If user doesn't exist, register them
            await authApi.registerUser({ email });
            const retryResponse = await authApi.getCurrentUser();

            if (!retryResponse.success) {
                clearAuth();
                return { success: false, error: 'Failed to authenticate' };
            }
        }

        const userData = response.data as { uid: string; email: string; name?: string; role: string } | undefined;
        const isAdmin = userData?.role === 'admin';

        const user: UserInfo = {
            uid: userData?.uid || email,
            email: userData?.email || email,
            displayName: userData?.name,
            role: isAdmin ? 'admin' : 'customer',
        };

        storeUser(user);

        return { success: true, user, isAdmin };
    } catch (error: unknown) {
        console.error('Sign in error:', error);
        clearAuth();
        return { success: false, error: error instanceof Error ? error.message : 'Sign in failed' };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sign Up with Email
// ─────────────────────────────────────────────────────────────────────────────
export async function signUpWithEmail(
    email: string,
    _password: string,
    name?: string
): Promise<AuthResponse> {
    try {
        // Mock token for demo
        const mockToken = btoa(`${email}:${Date.now()}`);
        setAuthToken(mockToken);

        // Register user in backend
        const response = await authApi.registerUser({
            email,
            name,
        });

        if (!response.success) {
            clearAuth();
            return { success: false, error: response.error?.message || 'Registration failed' };
        }

        const user: UserInfo = {
            uid: email,
            email,
            displayName: name,
            role: 'customer',
        };

        storeUser(user);

        return { success: true, user, isAdmin: false };
    } catch (error: unknown) {
        console.error('Sign up error:', error);
        clearAuth();
        return { success: false, error: error instanceof Error ? error.message : 'Sign up failed' };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sign Out
// ─────────────────────────────────────────────────────────────────────────────
export function signOut(): void {
    clearAuth();
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ADMIN_KEY);
}

// ─────────────────────────────────────────────────────────────────────────────
// Check if authenticated
// ─────────────────────────────────────────────────────────────────────────────
export function isAuthenticated(): boolean {
    return getStoredUser() !== null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Check if admin
// ─────────────────────────────────────────────────────────────────────────────
export function isAdmin(): boolean {
    const user = getStoredUser();
    return user?.role === 'admin';
}

// ─────────────────────────────────────────────────────────────────────────────
// Set first admin (one-time setup)
// ─────────────────────────────────────────────────────────────────────────────
export async function setFirstAdmin(): Promise<ApiResponse> {
    return authApi.setAdmin();
}

// ─────────────────────────────────────────────────────────────────────────────
// Transfer admin role
// ─────────────────────────────────────────────────────────────────────────────
export async function transferAdminRole(newAdminEmail: string): Promise<ApiResponse> {
    return authApi.transferAdmin(newAdminEmail);
}
