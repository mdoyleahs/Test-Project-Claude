import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import {
  Calendar, Heart, Users, MapPin, DollarSign, Package, BarChart3,
  Settings, Building, Mail, UserCog, Handshake, HandHeart,
  ChevronDown, ChevronRight, FileText, MessageSquare, LayoutGrid, Image
} from 'lucide-react';

// Import all admin dashboard feature pages
import AdminDashboardOverviewPage from '@/pages/admin/Overview/AdminDashboardOverviewPage';
import AdminEventsPage from '@/features/events/pages/admin/AdminEventsPage';
import AdminPantryPage from '@/features/pantry/pages/admin/AdminPantryPage';
import AdminVolunteerOpportunitiesPage from '@/features/volunteers/pages/admin/AdminVolunteerOpportunitiesPage';
import AdminVolunteerManagementPage from '@/features/volunteers/pages/admin/AdminVolunteerManagementPage';
import AdminMissionsPage from '@/features/missions/pages/admin/AdminMissionsPage';
import AdminNewsletterPage from '@/features/newsletter/pages/admin/AdminNewsletterPage';
import AdminDashboardUserManagementPage from '@/pages/admin/UserManagement/AdminDashboardUserManagementPage';
import AdminPartnersPage from '@/features/partners/pages/admin/AdminPartnersPage';
import AdminDashboardDonorManagementPage from '@/features/donations/pages/admin/AdminDonorManagementPage';
import AdminDashboardDonationsPage from '@/features/donations/pages/admin/AdminDonationsPage';
import AdminDashboardCampaignsPage from '@/features/donations/pages/admin/AdminCampaignsPage';
import AdminDashboardLocationsPage from '@/pages/admin/Locations/AdminDashboardLocationsPage';
import AdminSettingsPage from '@/features/settings/pages/admin/AdminSettingsPage';
import ContactInquiriesPage from '@/features/contact/pages/admin/ContactInquiriesPage';
import FeatureManagementPage from '@/pages/admin/FeatureManagement/FeatureManagementPage';
import AssetManagementPage from '@/features/media/pages/admin/AssetManagementPage';

const AdminDashboardSidebar = ({ activeSection, setActiveSection }: { activeSection: string, setActiveSection: (section: string) => void }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(['donors']);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const menuItems = [
    { id: 'overview', title: 'Overview', icon: BarChart3 },
    { id: 'events', title: 'Events', icon: Calendar },
    { id: 'pantry', title: 'Pantry', icon: Package },
    { id: 'volunteer-opportunities', title: 'Volunteer Opportunities', icon: Heart },
    { id: 'volunteer-management', title: 'Volunteer Management', icon: Users },
    { id: 'missions', title: 'Missions', icon: MapPin },
    { id: 'newsletter', title: 'Newsletter', icon: Mail },
    { id: 'contact-inquiries', title: 'Contact Inquiries', icon: MessageSquare },
    { id: 'user-management', title: 'User Management', icon: UserCog },
    { id: 'partners', title: 'Partners', icon: Handshake },
    { 
      id: 'donors', 
      title: 'Donors & Donations', 
      icon: HandHeart,
      isCategory: true,
      subItems: [
        { id: 'donor-management', title: 'Donor Management' },
        { id: 'donations', title: 'Donation Tracking' },
        { id: 'campaigns', title: 'Campaign Management' }
      ]
    },
    { id: 'locations', title: 'Ministry Locations', icon: Building },
    { id: 'assets', title: 'Asset Management', icon: Image },
    { id: 'feature-management', title: 'Feature Management', icon: LayoutGrid },
    { id: 'settings', title: 'App Settings', icon: Settings },
  ];

  return (
    <div className={`bg-white border-r transition-all duration-300 flex flex-col h-full ${isCollapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4 border-b flex-shrink-0">
        <div className="flex items-center justify-between">
          {!isCollapsed && <h2 className="font-semibold text-lg">Admin Dashboard</h2>}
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

      <nav className="p-2 overflow-y-auto flex-1">
        {menuItems.map((item) => (
          <div key={item.id}>
            {item.isCategory ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => toggleSection(item.id)}
                  className={`w-full justify-start mb-1 ${isCollapsed ? 'px-2' : 'px-4'}`}
                >
                  {item.icon && <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />}
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left">{item.title}</span>
                      {expandedSections.includes(item.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </>
                  )}
                </Button>
                {!isCollapsed && expandedSections.includes(item.id) && item.subItems && (
                  <div className="ml-6 mt-1">
                    {item.subItems.map((subItem) => (
                      <Button
                        key={subItem.id}
                        variant={activeSection === subItem.id ? "default" : "ghost"}
                        onClick={() => setActiveSection(subItem.id)}
                        className="w-full justify-start mb-1 text-sm"
                        size="sm"
                      >
                        {subItem.title}
                      </Button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <Button
                variant={activeSection === item.id ? "default" : "ghost"}
                onClick={() => setActiveSection(item.id)}
                className={`w-full justify-start mb-1 ${isCollapsed ? 'px-2' : 'px-4'}`}
              >
                {item.icon && <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />}
                {!isCollapsed && <span>{item.title}</span>}
              </Button>
            )}
          </div>
        ))}
      </nav>
    </div>
  );
};

const AdminDashboardPage = () => {
  const [activeSection, setActiveSection] = useState('overview');

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return <AdminDashboardOverviewPage />;
      case 'events':
        return <AdminEventsPage />;
      case 'pantry':
        return <AdminPantryPage />;
      case 'volunteer-opportunities':
        return <AdminVolunteerOpportunitiesPage />;
      case 'volunteer-management':
        return <AdminVolunteerManagementPage />;
      case 'missions':
        return <AdminMissionsPage />;
      case 'newsletter':
        return <AdminNewsletterPage />;
      case 'contact-inquiries':
        return <ContactInquiriesPage />;
      case 'user-management':
        return <AdminDashboardUserManagementPage />;
      case 'partners':
        return <AdminPartnersPage />;
      case 'donor-management':
        return <AdminDashboardDonorManagementPage />;
      case 'donations':
        return <AdminDashboardDonationsPage />;
      case 'campaigns':
        return <AdminDashboardCampaignsPage />;
      case 'locations':
        return <AdminDashboardLocationsPage />;
      case 'assets':
        return <AssetManagementPage />;
      case 'feature-management':
        return <FeatureManagementPage />;
      case 'settings':
        return <AdminSettingsPage />;
      default:
        return <AdminDashboardOverviewPage />;
    }
  };

  const getUserInitials = () => {
    // Get from auth context when available
    return 'AD';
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
                Admin Dashboard
              </h1>
              <p className="text-sm text-gray-500">Kansas City Dream Center</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        <AdminDashboardSidebar activeSection={activeSection} setActiveSection={setActiveSection} />
        <main className="flex-1 p-6 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPage;