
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
import { AppRoute, UserProfile, UserRole } from './types';
import { authService } from './services/authService';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Check auth on load
  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setIsLoadingAuth(false);
  }, []);

  const handleLoginSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
  };

  const handleRoleSelected = (role: UserRole) => {
    if (user) {
      const updatedUser = { ...user, role };
      setUser(updatedUser);
      // Update in storage as well to persist the view change during session
      localStorage.setItem('tm_auth_user', JSON.stringify(updatedUser));
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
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
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  // 1. Not Logged In -> Show Login
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // 2. Logged In but No Role -> Show Role Selection
  if (!user.role) {
    return <RoleSelection onRoleSelected={handleRoleSelected} />;
  }

  // 3. Authenticated & Authorized -> Show App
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
};

export default App;
