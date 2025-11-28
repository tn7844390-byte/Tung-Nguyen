
import { UserProfile, UserRole, LoginActivity } from '../types';
import { storageService } from './storageService';

const STORAGE_KEY_USER = 'tm_auth_user';

// Simulates a database of users
const MOCK_GOOGLE_USER: UserProfile = {
  id: 'google-uid-888888',
  email: 'tungnguyenthanh0088@gmail.com',
  name: 'Nguyễn Thanh Tùng',
  avatar: 'https://ui-avatars.com/api/?name=Nguyen+Thanh+Tung&background=0D8ABC&color=fff&size=128',
  // role is undefined initially for new users
};

export const authService = {
  // Simulate Google Login
  loginWithGoogle: async (): Promise<UserProfile> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Record Login Activity
        const activity: LoginActivity = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            device: navigator.platform || 'Unknown Device',
            ip: '192.168.1.' + Math.floor(Math.random() * 255), // Mock IP
            location: 'Hanoi, Vietnam',
            status: 'success'
        };
        storageService.saveLoginHistory(activity);

        // Check if we have a user stored in "DB" (localStorage) to persist role across reloads
        const stored = localStorage.getItem(STORAGE_KEY_USER);
        if (stored) {
          resolve(JSON.parse(stored));
        } else {
          // First time login - return user without role
          resolve({ ...MOCK_GOOGLE_USER });
        }
      }, 1000); // Fake network delay
    });
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY_USER);
    // In a real app, we might want to keep the record but clear the session.
    // Here we clear everything to allow testing the flow again.
  },

  getCurrentUser: (): UserProfile | null => {
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    return stored ? JSON.parse(stored) : null;
  },

  updateUserRole: async (role: UserRole): Promise<UserProfile> => {
    return new Promise((resolve, reject) => {
      const stored = localStorage.getItem(STORAGE_KEY_USER);
      let user = stored ? JSON.parse(stored) : { ...MOCK_GOOGLE_USER };
      
      // Update role
      user.role = role;
      
      // Save to "DB"
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      
      setTimeout(() => {
        resolve(user);
      }, 500);
    });
  }
};
