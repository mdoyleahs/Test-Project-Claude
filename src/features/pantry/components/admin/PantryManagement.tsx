import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Package, Calendar, List, Settings, BarChart3, Clock, Users, CheckCircle } from 'lucide-react';
import PantrySettingsComponent from './PantrySettings';
import PantryAppointmentsList from './PantryAppointmentsList';
import PantryCalendarView from './PantryCalendarView';
import { getPantryAppointments } from '@/data/mockPantryData';

const PantryManagement = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Calculate statistics
  const appointments = getPantryAppointments();
  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(apt => apt.appointmentDate === today);
  const upcomingAppointments = appointments.filter(apt => 
    apt.appointmentDate >= today && apt.status === 'scheduled'
  );
  const completedThisWeek = appointments.filter(apt => {
    const aptDate = new Date(apt.appointmentDate);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return aptDate >= weekAgo && apt.status === 'completed';
  });
  const noShowsThisMonth = appointments.filter(apt => {
    const aptDate = new Date(apt.appointmentDate);
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    return aptDate >= monthAgo && apt.status === 'no-show';
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Pantry Management</h2>
        <p className="text-muted-foreground">
          Manage food and clothing pantry appointments, schedules, and settings
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="appointments" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            Appointments
          </TabsTrigger>
          <TabsTrigger value="calendar" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{todayAppointments.length}</div>
                <p className="text-xs text-muted-foreground">
                  {todayAppointments.filter(apt => apt.pantryType === 'food').length} food, {todayAppointments.filter(apt => apt.pantryType === 'clothing').length} clothing
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming This Week</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
                <p className="text-xs text-muted-foreground">Scheduled appointments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Served This Week</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedThisWeek.length}</div>
                <p className="text-xs text-muted-foreground">Completed appointments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">No-Shows (30 days)</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{noShowsThisMonth.length}</div>
                <p className="text-xs text-muted-foreground">
                  {((noShowsThisMonth.length / appointments.length) * 100).toFixed(1)}% rate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest pantry appointments and updates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {appointments.slice(0, 5).map(apt => (
                  <div key={apt.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {apt.pantryType === 'food' ? (
                        <Package className="h-4 w-4 text-orange-500" />
                      ) : (
                        <Package className="h-4 w-4 text-purple-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{apt.userName}</p>
                        <p className="text-xs text-muted-foreground">
                          {apt.appointmentDate} at {apt.appointmentTime} - {apt.pantryType} pantry
                        </p>
                      </div>
                    </div>
                    <div className="text-xs">
                      <span className={`px-2 py-1 rounded-full ${
                        apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                        apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                        apt.status === 'cancelled' ? 'bg-gray-100 text-gray-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats by Pantry Type */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-orange-500" />
                  Food Pantry Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Appointments</span>
                    <span className="font-medium">{appointments.filter(apt => apt.pantryType === 'food').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Scheduled</span>
                    <span className="font-medium">{appointments.filter(apt => apt.pantryType === 'food' && apt.status === 'scheduled').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Completed</span>
                    <span className="font-medium">{appointments.filter(apt => apt.pantryType === 'food' && apt.status === 'completed').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Operating Days</span>
                    <span className="font-medium">Tuesday, Thursday</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Hours</span>
                    <span className="font-medium">2:00 PM - 4:50 PM</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-purple-500" />
                  Clothing Pantry Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Appointments</span>
                    <span className="font-medium">{appointments.filter(apt => apt.pantryType === 'clothing').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Scheduled</span>
                    <span className="font-medium">{appointments.filter(apt => apt.pantryType === 'clothing' && apt.status === 'scheduled').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Completed</span>
                    <span className="font-medium">{appointments.filter(apt => apt.pantryType === 'clothing' && apt.status === 'completed').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Operating Days</span>
                    <span className="font-medium">Tuesday, Thursday</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Hours</span>
                    <span className="font-medium">2:00 PM - 5:00 PM</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="appointments" className="mt-6">
          <PantryAppointmentsList />
        </TabsContent>

        <TabsContent value="calendar" className="mt-6">
          <PantryCalendarView />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <PantrySettingsComponent />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PantryManagement;