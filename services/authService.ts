
import { UserProfile, UserRole, LoginActivity } from '../types';
import { storageService } from './storageService';
import { firebaseService } from './firebaseService';

const STORAGE_KEY_USER = 'tm_auth_user';

export const authService = {
  loginWithGoogle: async (): Promise<UserProfile> => {
    
    // Check if Firebase is configured
    if (!firebaseService.isConfigured()) {
        alert("Vui lòng cấu hình Firebase trong phần Bảo Mật để sử dụng tính năng đăng nhập Google thật.");
        // Fallback for demo without keys
        return new Promise((resolve) => {
            setTimeout(() => {
                const mockUser: UserProfile = {
                    id: 'mock-user-123',
                    email: 'demo@teachermate.ai',
                    name: 'Nguyễn Thanh Tùng (Demo)',
                    avatar: 'https://ui-avatars.com/api/?name=Nguyen+Thanh+Tung&background=0D8ABC&color=fff',
                };
                localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(mockUser));
                storageService.initializeData();
                resolve(mockUser);
            }, 1000);
        });
    }

    try {
        const user = await firebaseService.loginGoogle();
        
        // Save session locally
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
        
        // Log Activity
        const activity: LoginActivity = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            device: navigator.platform || 'Browser',
            ip: 'Unknown',
            location: 'Vietnam',
            status: 'success'
        };
        storageService.saveLoginHistory(activity);

        // SYNC DATA FROM CLOUD
        await storageService.syncFromCloud(user);

        return user;
    } catch (error: any) {
        console.error("Google Login Error:", error);

        // FALLBACK FOR SANDBOX ENVIRONMENTS (Bolt, StackBlitz, etc.)
        // This specific error means popups/auth are blocked by the iframe policy
        if (error.code === 'auth/operation-not-supported-in-this-environment' || 
            error.message?.includes('operation-not-supported-in-this-environment') ||
            error.code === 'auth/popup-blocked') {
            
            console.warn("Environment does not support Google Auth. Falling back to Demo Mode.");
            alert("Môi trường hiện tại hạn chế đăng nhập Google (Sandbox). Hệ thống sẽ chuyển sang chế độ Demo để bạn tiếp tục trải nghiệm.");
            
            const mockUser: UserProfile = {
                id: 'mock-user-123',
                email: 'demo@teachermate.ai',
                name: 'Nguyễn Thanh Tùng (Demo)',
                avatar: 'https://ui-avatars.com/api/?name=Nguyen+Thanh+Tung&background=0D8ABC&color=fff',
            };
            localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(mockUser));
            storageService.initializeData();
            return mockUser;
        }

        throw error;
    }
  },

  logout: async () => {
    await firebaseService.logout();
    localStorage.removeItem(STORAGE_KEY_USER);
    window.location.reload();
  },

  getCurrentUser: (): UserProfile | null => {
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    return stored ? JSON.parse(stored) : null;
  },

  updateUserRole: async (role: UserRole): Promise<UserProfile> => {
    const user = authService.getCurrentUser();
    if (user) {
        user.role = role;
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
        
        if (firebaseService.isConfigured()) {
            await firebaseService.saveUserRole(user.id, role);
        }
        return user;
    }
    throw new Error("No user logged in");
  },

  updateCurrentUser: (updates: Partial<UserProfile>) => {
      const user = authService.getCurrentUser();
      if (user) {
          const updated = { ...user, ...updates };
          localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updated));
          return updated;
      }
      return null;
  }
};
