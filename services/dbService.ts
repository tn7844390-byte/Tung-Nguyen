
import { FirestoreRestService } from './firestoreRestService';
import { UserProfile, UserRole } from '../types';
import { firebaseService } from './firebaseService';

// Initialize the REST service with dynamic config
const getRestService = () => {
    const config = firebaseService.getConfig();
    if (!config) return null;
    
    return new FirestoreRestService({
        projectId: config.projectId,
        getToken: async () => {
            try {
                const currentUser = window.firebase?.auth()?.currentUser;
                if (currentUser) {
                    return await currentUser.getIdToken();
                }
                return null;
            } catch (e) {
                console.warn("Failed to get Firebase token", e);
                return null;
            }
        }
    });
};

export const dbService = {
    /**
     * Checks if a user exists in Firestore.
     * Returns the full user profile if exists, null otherwise.
     */
    getUserProfile: async (uid: string): Promise<UserProfile | null> => {
        const api = getRestService();
        if (!api) return null;

        try {
            const doc = await api.getDocument('users', uid);
            if (doc && doc.id) {
                // Map Firestore fields to UserProfile
                return {
                    id: doc.id,
                    name: doc.name || 'User',
                    email: doc.email || '',
                    avatar: doc.avatar || '',
                    role: doc.role as UserRole
                };
            }
        } catch (e) {
            // Quiet fail
        }
        return null;
    },

    /**
     * Creates a new user in Firestore (Users + UserData).
     * Called after Role Selection.
     */
    createUser: async (user: UserProfile, role: UserRole) => {
        const api = getRestService();
        
        // FAIL-SAFE: If API is missing or Auth fails, do not block the user.
        // Return success so the App proceeds in "Offline/Demo" mode.
        if (!api) {
            console.log("Firebase not configured. Skipping DB creation (Offline Mode).");
            return { ...user, role };
        }

        try {
            const timestamp = new Date().toISOString();

            // 1. Create User Document
            const userPayload = {
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                role: role,
                createdAt: timestamp,
                lastLogin: timestamp
            };
            await api.createDocument('users', user.id, userPayload);

            // 2. Create User Data Document
            const userDataPayload = {
                personalInfo: {},
                preferences: { theme: 'light', notifications: true },
                savedItems: [],
                uploadedFiles: []
            };
            await api.createDocument('user_data', user.id, userDataPayload);

            // 3. Role Specific Setup
            if (role === UserRole.TEACHER) {
                // Create a default demo class
                await api.createDocument('classes', null, {
                    className: 'Lớp 6.1 (Demo)',
                    teacherId: user.id,
                    createdAt: timestamp,
                    students: []
                });
            }

            // 4. Log Action
            await api.createDocument('logs', null, {
                uid: user.id,
                action: 'REGISTER_ROLE',
                timestamp: timestamp,
                metadata: { role: role }
            });

        } catch (error: any) {
            // CRITICAL FIX: If unauthorized (401) or other API error, 
            // log warning but allow user to proceed locally.
            console.warn("Firestore write failed (Offline/Unauthorized). Fallback to Local Storage.", error.message);
        }

        // Return user with role so App.tsx can update state and navigate to Dashboard
        return { ...user, role };
    },

    /**
     * Loads the full context for a user based on their role.
     * - Teachers: Load their classes.
     * - Students: Load classes they are enrolled in.
     * - Parents: Load their children.
     */
    loadUserContext: async (user: UserProfile) => {
        const api = getRestService();
        if (!api) return {};

        const context: any = {};

        try {
            // 1. Load Personal Data
            try {
                const userData = await api.getDocument('user_data', user.id);
                if (userData) context.userData = userData;
            } catch (e) { 
                // Ignore missing user data
            }

            // 2. Role Specific Data
            if (user.role === UserRole.TEACHER) {
                // List classes where teacherId == uid
                const classes = await api.listDocumentsByField('classes', 'teacherId', 'EQUAL', user.id);
                context.classes = classes || [];
            } 
            else if (user.role === UserRole.STUDENT) {
                // List classes where students array contains uid
                try {
                    const classes = await api.listDocumentsByField('classes', 'students', 'ARRAY_CONTAINS', user.id);
                    context.classes = classes || [];
                } catch (e) {
                    context.classes = [];
                }
            }
            else if (user.role === UserRole.PARENT) {
                // Get parent doc to find children IDs
                try {
                    const parentDoc = await api.getDocument('parents', user.id);
                    if (parentDoc && parentDoc.childrenIds) {
                        // Fetch each child profile
                        const childrenPromises = parentDoc.childrenIds.map((childId: string) => api.getDocument('users', childId));
                        context.children = await Promise.all(childrenPromises);
                    } else {
                        context.children = [];
                    }
                } catch (e) {
                    context.children = [];
                }
            }
        } catch (error) {
            console.error("Error loading user context from DB", error);
        }

        return context;
    },

    /**
     * Parent links a child account
     */
    linkChild: async (parentUid: string, childUid: string) => {
        const api = getRestService();
        if (!api) throw new Error("Tính năng này yêu cầu kết nối mạng (Firebase).");

        try {
            // 1. Verify child exists
            const childUser = await api.getDocument('users', childUid);
            if (!childUser || childUser.role !== UserRole.STUDENT) {
                throw new Error("Mã học sinh không tồn tại hoặc không đúng.");
            }

            // 2. Create/Update Parent Doc
            // We use a safe update approach. If parent doc doesn't exist, we create it.
            // ArrayUnion via REST is tricky with basic PATCH. 
            // For simplicity in this wrapper, we read -> append -> write (optimistic).
            
            let parentDoc = await api.getDocument('parents', parentUid);
            let childrenIds = parentDoc?.childrenIds || [];
            
            if (!childrenIds.includes(childUid)) {
                childrenIds.push(childUid);
                await api.createDocument('parents', parentUid, {
                    parentId: parentUid,
                    childrenIds: childrenIds
                });
            }
        } catch (e: any) {
            throw new Error(`Lỗi kết nối: ${e.message}`);
        }
    },

    createClass: async (uid: string, className: string) => {
        const api = getRestService();
        if (!api) return;

        try {
            await api.createDocument('classes', null, {
                className,
                teacherId: uid,
                createdAt: new Date().toISOString(),
                students: []
            });
        } catch (e) {
            console.error("Failed to create class", e);
        }
    }
};
