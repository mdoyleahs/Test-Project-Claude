import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import {
  Calendar, Heart, MapPin, DollarSign, Package,
  BarChart3, Settings, Users
} from 'lucide-react';
import { useAuth } from '@/app/providers/AuthContext';
import { Navigate } from 'react-router-dom';

// Import all user dashboard feature pages
import UserDashboardOverviewPage from '@/pages/user/Overview/UserDashboardOverviewPage';
import UserEventsPage from '@/features/events/pages/user/UserEventsPage';
import UserPantryPage from '@/features/pantry/pages/user/UserPantryPage';
import UserVolunteerPage from '@/features/volunteers/pages/user/UserVolunteerPage';
import UserMissionsPage from '@/features/missions/pages/user/UserMissionsPage';
import UserDashboardDonationsPage from '@/features/donations/pages/user/UserDonationsPage';
import UserSettingsPage from '@/features/settings/pages/user/UserSettingsPage';
import { HouseholdManagement } from '@/features/households/pages/HouseholdManagement';

const DashboardSidebar = ({ activeSection, setActiveSection }: { activeSection: string, setActiveSection: (section: string) => void }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'overview', title: 'Overview', icon: BarChart3 },
    { id: 'household', title: 'My Household', icon: Users },
    { id: 'events', title: 'Events', icon: Calendar },
    { id: 'pantry', title: 'Pantry', icon: Package },
    { id: 'volunteer', title: 'Volunteer', icon: Heart },
    { id: 'missions', title: 'Missions', icon: MapPin },
    { id: 'donations', title: 'Donations', icon: DollarSign },
    { id: 'settings', title: 'Settings', icon: Settings },
  ];

  return (
    <div className={`bg-white border-r transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          {!isCollapsed && <h2 className="font-semibold text-lg">Dashboard</h2>}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="ml-auto"
          >
            {isCollapsed ? '→' : '←'}
          </Button>
        </div>
      </div>
      
      <nav className="p-2">
        {menuItems.map((item) => (
          <Button
            key={item.id}
            variant={activeSection === item.id ? "default" : "ghost"}
            onClick={() => setActiveSection(item.id)}
            className={`w-full justify-start mb-1 ${isCollapsed ? 'px-2' : 'px-4'}`}
          >
            <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />
            {!isCollapsed && <span>{item.title}</span>}
          </Button>
        ))}
      </nav>
    </div>
  );
};

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return <UserDashboardOverviewPage />;
      case 'household':
        return <HouseholdManagement />;
      case 'events':
        return <UserEventsPage />;
      case 'pantry':
        return <UserPantryPage />;
      case 'volunteer':
        return <UserVolunteerPage />;
      case 'missions':
        return <UserMissionsPage />;
      case 'donations':
        return <UserDashboardDonationsPage />;
      case 'settings':
        return <UserSettingsPage />;
      default:
        return <UserDashboardOverviewPage />;
    }
  };

  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="text-sm font-semibold bg-primary text-primary-foreground">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Welcome, {user?.firstName || 'User'}!
              </h1>
              <p className="text-sm text-gray-500">Kansas City Dream Center</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        <DashboardSidebar activeSection={activeSection} setActiveSection={setActiveSection} />
        <main className="flex-1 p-6 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;