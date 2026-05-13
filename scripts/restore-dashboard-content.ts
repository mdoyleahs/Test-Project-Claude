#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';

interface DashboardMapping {
  feature: string;
  componentImport: string;
  componentName: string;
}

// Admin Dashboard Mappings
const adminMappings: DashboardMapping[] = [
  { 
    feature: 'admin-dashboard-events', 
    componentImport: "import { AdminEventsManagement } from '@/components/admin/events';",
    componentName: 'AdminEventsManagement'
  },
  { 
    feature: 'admin-dashboard-pantry', 
    componentImport: "import { PantryManagement } from '@/components/admin/pantry';",
    componentName: 'PantryManagement'
  },
  { 
    feature: 'admin-dashboard-volunteer-opportunities', 
    componentImport: "import { AdminVolunteerOpportunitiesManagement } from '@/components/admin/volunteers';",
    componentName: 'AdminVolunteerOpportunitiesManagement'
  },
  { 
    feature: 'admin-dashboard-volunteer-management', 
    componentImport: "import { VolunteerManagement } from '@/components/admin/volunteers';",
    componentName: 'VolunteerManagement'
  },
  { 
    feature: 'admin-dashboard-waivers', 
    componentImport: "import WaiverManagement from '@/components/admin/waivers/WaiverManagement';",
    componentName: 'WaiverManagement'
  },
  { 
    feature: 'admin-dashboard-missions', 
    componentImport: "import { MissionsManagement } from '@/components/admin/missions';",
    componentName: 'MissionsManagement'
  },
  { 
    feature: 'admin-dashboard-newsletter', 
    componentImport: "import { NewsletterManagement } from '@/components/admin/newsletter';",
    componentName: 'NewsletterManagement'
  },
  { 
    feature: 'admin-dashboard-user-management', 
    componentImport: "import { AdminUserManagement } from '@/components/admin/users';",
    componentName: 'AdminUserManagement'
  },
  { 
    feature: 'admin-dashboard-partners', 
    componentImport: "import { PartnerManagement } from '@/components/admin/partners';",
    componentName: 'PartnerManagement'
  },
  { 
    feature: 'admin-dashboard-donor-management', 
    componentImport: "import { DonorManagement } from '@/components/admin/donors';",
    componentName: 'DonorManagement'
  },
  { 
    feature: 'admin-dashboard-donations', 
    componentImport: "import { DonationsManagement } from '@/components/admin/donors';",
    componentName: 'DonationsManagement'
  },
  { 
    feature: 'admin-dashboard-campaigns', 
    componentImport: "import { CampaignManagement } from '@/components/admin/donors';",
    componentName: 'CampaignManagement'
  },
  { 
    feature: 'admin-dashboard-locations', 
    componentImport: "import { MinistryLocationsManagement } from '@/components/admin/locations';",
    componentName: 'MinistryLocationsManagement'
  },
  { 
    feature: 'admin-dashboard-settings', 
    componentImport: "import AppSettings from '@/components/admin/settings/AppSettings';",
    componentName: 'AppSettings'
  }
];

// User Dashboard Mappings
const userMappings: DashboardMapping[] = [
  { 
    feature: 'user-dashboard-events', 
    componentImport: "import EventsOverview from '@/components/events/EventsOverview';",
    componentName: 'EventsOverview'
  },
  { 
    feature: 'user-dashboard-pantry', 
    componentImport: "import PantryOverview from '@/components/pantry/PantryOverview';",
    componentName: 'PantryOverview'
  },
  { 
    feature: 'user-dashboard-volunteer', 
    componentImport: "import VolunteerOverview from '@/components/volunteer/VolunteerOverview';",
    componentName: 'VolunteerOverview'
  },
  { 
    feature: 'user-dashboard-missions', 
    componentImport: "import MissionsOverview from '@/components/missions/MissionsOverview';",
    componentName: 'MissionsOverview'
  },
  { 
    feature: 'user-dashboard-donations', 
    componentImport: "import { DonationsOverview } from '@/components/donations/DonationsOverview';",
    componentName: 'DonationsOverview'
  },
  { 
    feature: 'user-dashboard-household', 
    componentImport: "import { HouseholdManagement } from '@/components/dashboard/HouseholdManagement';",
    componentName: 'HouseholdManagement'
  },
  { 
    feature: 'user-dashboard-settings', 
    componentImport: "import { UserSettings } from '@/components/dashboard/UserSettings';",
    componentName: 'UserSettings'
  }
];

function getPageComponentName(featureName: string): string {
  return featureName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('') + 'Page';
}

function restoreDashboardPage(mapping: DashboardMapping) {
  const pageName = getPageComponentName(mapping.feature);
  const pageFile = path.join('src', 'features', mapping.feature, `${pageName}.tsx`);

  // Admin dashboard overview needs special handling
  if (mapping.feature === 'admin-dashboard-overview') {
    const overviewContent = `import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Users, Calendar, Package, DollarSign, Heart } from 'lucide-react';

const AdminDashboardOverviewPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to the Kansas City Dream Center admin dashboard
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">23</div>
            <p className="text-xs text-muted-foreground">8 this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pantry Appointments</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$45,678</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Volunteers</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">456</div>
            <p className="text-xs text-muted-foreground">32 new this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mission Participants</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">178</div>
            <p className="text-xs text-muted-foreground">Across 5 trips</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboardOverviewPage;`;
    fs.writeFileSync(pageFile, overviewContent);
    console.log(`✅ Restored: admin-dashboard-overview`);
    return;
  }

  // User dashboard overview needs special handling
  if (mapping.feature === 'user-dashboard-overview') {
    const overviewContent = `import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Package, Heart, MapPin, DollarSign } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const UserDashboardOverviewPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.firstName || 'User'}!</h1>
        <p className="text-muted-foreground mt-2">
          Here's your activity overview at Kansas City Dream Center
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Next: Community Dinner</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pantry Bookings</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Volunteer Hours</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donated</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$350</div>
            <p className="text-xs text-muted-foreground">Year to date</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest interactions with KCDC</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Registered for Thanksgiving Dinner</p>
                  <p className="text-xs text-muted-foreground">November 28, 2024</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Package className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Food Pantry Appointment</p>
                  <p className="text-xs text-muted-foreground">November 20, 2024</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Heart className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Volunteered at Food Distribution</p>
                  <p className="text-xs text-muted-foreground">November 15, 2024</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserDashboardOverviewPage;`;
    fs.writeFileSync(pageFile, overviewContent);
    console.log(`✅ Restored: user-dashboard-overview`);
    return;
  }

  // Regular dashboard pages
  const content = `import React from 'react';
${mapping.componentImport}

const ${pageName} = () => {
  return <${mapping.componentName} />;
};

export default ${pageName};`;

  fs.writeFileSync(pageFile, content);
  console.log(`✅ Restored: ${mapping.feature}`);
}

// Main execution
console.log('🔄 Restoring Dashboard Content\n');
console.log('=' .repeat(60));

console.log('\n📊 Admin Dashboard Pages:');
// Add overview page
restoreDashboardPage({ 
  feature: 'admin-dashboard-overview', 
  componentImport: '', 
  componentName: '' 
});
adminMappings.forEach(mapping => {
  restoreDashboardPage(mapping);
});

console.log('\n👤 User Dashboard Pages:');
// Add overview page
restoreDashboardPage({ 
  feature: 'user-dashboard-overview', 
  componentImport: '', 
  componentName: '' 
});
userMappings.forEach(mapping => {
  restoreDashboardPage(mapping);
});

console.log('\n' + '=' .repeat(60));
console.log('✨ Dashboard content restoration complete!');