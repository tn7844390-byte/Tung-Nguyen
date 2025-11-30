
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { LessonPlanner } from './components/LessonPlanner';
import { GameCreator } from './components/GameCreator';
import { GradeManager } from './components/GradeManager';
import { ResourceHub } from './components/ResourceHub';
import { Schedule } from './components/Schedule';
import { ProfessionalPlan } from './components/ProfessionalPlan';
import { VideoLibrary } from './components/VideoLibrary';
import { RubricsManager } from './components/RubricsManager';
import { SecurityMonitor } from './components/SecurityMonitor';
import { Login } from './components/Login';
import { RoleSelection } from './components/RoleSelection';
import { LandingPage } from './components/LandingPage';
import { AppRoute, UserProfile, UserRole } from './types';
import { authService } from './services/authService';
import { Loader2 } from 'lucide-react';
import { storageService } from './services/storageService';
import { firebaseService } from './services/firebaseService';
import { dbService } from './services/dbService';

const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  
  // State to hold a user who authenticated but hasn't selected a role
  const [tempUser, setTempUser] = useState<UserProfile | null>(null);
  
  // State to show public landing page
  const [showLanding, setShowLanding] = useState(true);

  // Check auth on load
  useEffect(() => {
    const initApp = async () => {
        firebaseService.initialize();

        // 1. Check if we have a local session
        const storedUser = authService.getCurrentUser();
        
        if (storedUser) {
            // 2. If configured, try to validate with Firestore
            if (firebaseService.isConfigured()) {
                const profile = await dbService.getUserProfile(storedUser.id);
                if (profile && profile.role) {
                    // User exists in DB and has role -> Go to Dashboard
                    setUser(profile);
                    await dbService.loadUserContext(profile); // Load classes/children
                    setShowLanding(false); // Skip landing
                } else {
                    // User logged in but DB record missing or no role -> Go to Role Selection
                    setTempUser(storedUser);
                    setUser(null);
                    setShowLanding(false); // Skip landing to fix role
                }
            } else {
                // Offline/Demo Mode
                storageService.initializeData();
                setUser(storedUser);
                setShowLanding(false); // Skip landing
            }
        }
        
        setIsLoadingAuth(false);
    };

    initApp();
  }, []);

  const handleLoginSuccess = async (loggedInUser: UserProfile) => {
    setIsLoadingAuth(true);
    // Check if user exists in Firestore
    if (firebaseService.isConfigured()) {
        const profile = await dbService.getUserProfile(loggedInUser.id);
        if (profile && profile.role) {
            // User exists and has a role -> Go to Dashboard
            setUser(profile);
            await dbService.loadUserContext(profile);
        } else {
            // User authenticatd but no DB record -> Go to Role Selection
            setTempUser(loggedInUser);
        }
    } else {
        // Fallback for demo
        setUser(loggedInUser);
        if (!loggedInUser.role) setTempUser(loggedInUser); // Simulating flow
    }
    setIsLoadingAuth(false);
  };

  const handleRoleSelected = (role: UserRole) => {
    // Determine which user object to update
    const targetUser = user || tempUser;
    
    if (targetUser) {
      const updatedUser = { ...targetUser, role };
      setUser(updatedUser);
      setTempUser(null);
      
      // Update local storage
      localStorage.setItem('tm_auth_user', JSON.stringify(updatedUser));
      
      // dbService.createUser is called inside RoleSelection component
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setTempUser(null);
    setShowLanding(true); // Show landing on logout
  };

  const renderContent = () => {
    switch (currentRoute) {
      case AppRoute.DASHBOARD:
        return <Dashboard onNavigate={setCurrentRoute} />;
      case AppRoute.LESSON_PLANNER:
        return <LessonPlanner />;
      case AppRoute.GAME_CREATOR:
        return <GameCreator />;
      case AppRoute.GRADE_MANAGER:
        return <GradeManager />;
      case AppRoute.RESOURCE_HUB:
        return <ResourceHub />;
      case AppRoute.SCHEDULE:
        return <Schedule />;
      case AppRoute.PROFESSIONAL_PLAN:
        return <ProfessionalPlan />;
      case AppRoute.VIDEO_LIBRARY:
        return <VideoLibrary />;
      case AppRoute.RUBRICS:
        return <RubricsManager />;
      case AppRoute.SECURITY:
        return <SecurityMonitor />;
      default:
        return <Dashboard onNavigate={setCurrentRoute} />;
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-slate-500 font-medium">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  // 1. Landing Page (Public View)
  // Shown if no user is logged in (user/tempUser is null) AND showLanding is true
  if (!user && !tempUser && showLanding) {
      return <LandingPage onContinue={() => setShowLanding(false)} />;
  }

  // 2. Login Page
  // Shown if no user logged in AND landing page was passed
  if (!user && !tempUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // 3. Role Selection
  // Shown if logged in (tempUser) but no role selected
  if (tempUser && !user) {
    return <RoleSelection onRoleSelected={handleRoleSelected} tempUser={tempUser} />;
  }

  // 4. Authenticated & Authorized -> Show App
  if (user) {
    return (
      <Layout 
        currentRoute={currentRoute} 
        onNavigate={setCurrentRoute} 
        user={user}
        onLogout={handleLogout}
        onRoleChange={handleRoleSelected}
      >
        {renderContent()}
      </Layout>
    );
  }

  return null;
};

export default App;
