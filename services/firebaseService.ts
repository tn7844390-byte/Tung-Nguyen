
import { FirebaseConfig, UserProfile, UserRole } from '../types';

declare global {
    interface Window {
        firebase: any;
    }
}

const FIREBASE_CONFIG_KEY = 'tm_firebase_config';

export const firebaseService = {
    isConfigured: (): boolean => {
        return !!localStorage.getItem(FIREBASE_CONFIG_KEY);
    },

    saveConfig: (config: FirebaseConfig) => {
        localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
        window.location.reload(); // Reload to initialize firebase
    },

    getConfig: (): FirebaseConfig | null => {
        const stored = localStorage.getItem(FIREBASE_CONFIG_KEY);
        return stored ? JSON.parse(stored) : null;
    },

    initialize: () => {
        const config = firebaseService.getConfig();
        if (config && window.firebase && !window.firebase.apps.length) {
            try {
                window.firebase.initializeApp(config);
                console.log("Firebase initialized successfully");
            } catch (e) {
                console.error("Firebase init failed:", e);
            }
        }
    },

    // AUTHENTICATION
    loginGoogle: async (): Promise<UserProfile> => {
        if (!firebaseService.isConfigured()) {
            throw new Error("Firebase chưa được cấu hình");
        }
        const provider = new window.firebase.auth.GoogleAuthProvider();
        const result = await window.firebase.auth().signInWithPopup(provider);
        const user = result.user;
        
        // Fetch Role from Firestore
        const role = await firebaseService.getUserRole(user.uid);

        return {
            id: user.uid,
            name: user.displayName || 'Người dùng',
            email: user.email || '',
            avatar: user.photoURL || '',
            role: role || undefined // If undefined, App prompts selection
        };
    },

    logout: async () => {
        if (firebaseService.isConfigured()) {
            await window.firebase.auth().signOut();
        }
    },

    // FIRESTORE OPERATIONS
    db: () => window.firebase.firestore(),

    getUserRole: async (uid: string): Promise<UserRole | null> => {
        try {
            const doc = await firebaseService.db().collection('users').doc(uid).get();
            if (doc.exists) {
                return doc.data().role as UserRole;
            }
            return null;
        } catch (e) {
            console.error("Error fetching role", e);
            return null;
        }
    },

    saveUserRole: async (uid: string, role: UserRole) => {
        await firebaseService.db().collection('users').doc(uid).set({ role }, { merge: true });
    },

    // GENERIC DATA SYNC
    // Saves data to users/{uid}/data/{collectionName}
    // Instead of subcollections, we store simple JSON arrays in a document fields or single documents to mimic localStorage for simplicity in this migration
    // Strategy: collection 'userData' -> doc '{uid}' -> fields: students, lessons, etc.
    // OR Better: collection 'users' -> doc '{uid}' -> subcollection '{dataType}' -> doc 'list'
    
    saveData: async (uid: string, dataType: string, data: any) => {
        if (!firebaseService.isConfigured()) return;
        try {
            // Storing as a JSON string in a document to handle complex arrays easily
            // Path: users/{uid}/appData/{dataType}
            await firebaseService.db().collection('users').doc(uid).collection('appData').doc(dataType).set({
                content: JSON.stringify(data),
                updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log(`[Firebase] Saved ${dataType}`);
        } catch (e) {
            console.error(`[Firebase] Save failed for ${dataType}`, e);
        }
    },

    loadData: async (uid: string, dataType: string): Promise<any | null> => {
        if (!firebaseService.isConfigured()) return null;
        try {
            const doc = await firebaseService.db().collection('users').doc(uid).collection('appData').doc(dataType).get();
            if (doc.exists && doc.data().content) {
                return JSON.parse(doc.data().content);
            }
            return null;
        } catch (e) {
            console.error(`[Firebase] Load failed for ${dataType}`, e);
            return null;
        }
    }
};

// Initialize immediately if config exists
firebaseService.initialize();
