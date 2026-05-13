import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { useAuth } from '@/app/providers/AuthContext';
import { Menu, X, HelpCircle, Settings, LogOut, Shield } from 'lucide-react';
import { Users, Calendar, Heart, Phone, Handshake } from 'lucide-react';
import { DropdownNavigation } from '@/shared/components/ui/dropdown-navigation';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { useOrganizationLogo } from '@/features/settings/hooks/useOrganizationLogo';

const Header = () => {
  const {
    user,
    logout,
    isAuthenticated,
    isAdmin
  } = useAuth();
  const { logoUrl, organizationName } = useOrganizationLogo();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigation = [{
    id: 1,
    label: 'Home',
    link: '/'
  }, {
    id: 2,
    label: 'About',
    link: '/about',
    subMenus: [{
      title: 'Our Organization',
      items: [{
        label: 'Our Staff',
        description: 'Meet our dedicated team',
        icon: Users,
        href: '/staff'
      }, {
        label: 'Programs',
        description: 'Discover our initiatives',
        icon: Heart,
        href: '/programs'
      }]
    }]
  }, {
    id: 3,
    label: 'Services',
    link: '/services',
    subMenus: [{
      title: 'Community Services',
      items: [{
        label: 'Pantry',
        description: 'Food and clothing assistance',
        icon: Heart,
        href: '/pantry'
      }, {
        label: 'Events',
        description: 'Community gatherings',
        icon: Calendar,
        href: '/events'
      }]
    }]
  }, {
    id: 4,
    label: 'Volunteer',
    link: '/experience',
    subMenus: [{
      title: 'Get Involved',
      items: [{
        label: 'Outreach Opportunities',
        description: 'Join our volunteer programs',
        icon: Handshake,
        href: '/volunteer-opportunities'
      }, {
        label: 'Missions',
        description: 'Mission work and outreach',
        icon: Heart,
        href: '/missions'
      }]
    }]
  }, {
    id: 5,
    label: 'Contact',
    link: '/contact'
  }, {
    id: 6,
    label: 'Partner',
    link: '/partner'
  }];
  const isActive = (href: string) => {
    return location.pathname === href;
  };
  const accountDropdown = isAuthenticated ? [{
    name: 'Dashboard',
    href: '/dashboard'
  }, {
    name: 'Admin Dashboard',
    href: '/admin-dashboard'
  }, {
    name: 'Help Guides',
    href: '/help'
  }, {
    name: 'Logout',
    action: logout
  }] : [{
    name: 'Help Guides',
    href: '/help'
  }, {
    name: 'Register',
    href: '/register'
  }, {
    name: 'Login',
    href: '/login'
  }];
  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return 'U';
  };
  return <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="px-4">
        <div className="flex items-center justify-between h-[60px]">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img
              src={logoUrl || "/images/a6d8874a-21d2-4728-98c3-9c6471fc05e5.png"}
              alt={organizationName}
              className="h-6 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center">
            <DropdownNavigation navItems={navigation} />

            {/* Profile Dropdown for authenticated users */}
            {isAuthenticated ? <div className="ml-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="outline" aria-label="Open account menu" className="h-8 w-8">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {getUserInitials()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="max-w-64" align="end">
                    <DropdownMenuLabel className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-sm">
                          {getUserInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium text-foreground">
                          {user?.firstName} {user?.lastName}
                        </span>
                        <span className="truncate text-xs font-normal text-muted-foreground">
                          {user?.email}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard">
                          <Settings size={16} className="opacity-60" aria-hidden="true" />
                          <span>Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/admin-dashboard">
                          <Shield size={16} className="opacity-60" aria-hidden="true" />
                          <span>Admin Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/help">
                          <HelpCircle size={16} className="opacity-60" aria-hidden="true" />
                          <span>Help Guides</span>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout}>
                      <LogOut size={16} className="opacity-60" aria-hidden="true" />
                      <span>Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div> : (/* My Account Dropdown for non-authenticated users */
          <div className="relative group ml-4">
                <button className="text-sm font-medium text-gray-700 hover:text-primary transition-colors flex items-center gap-1 px-2 py-1">
                  My Account
                  <X size={16} />
                </button>
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border">
                  <div className="py-2">
                    {accountDropdown.map(dropdownItem => dropdownItem.action ? <button key={dropdownItem.name} onClick={dropdownItem.action} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-primary transition-colors">
                          {dropdownItem.name}
                        </button> : <Link key={dropdownItem.name} to={dropdownItem.href} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-primary transition-colors">
                          {dropdownItem.name}
                        </Link>)}
                  </div>
                </div>
              </div>)}
          </nav>

          {/* Mobile menu button */}
          <button className="lg:hidden p-2" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className={`lg:hidden transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'max-h-screen opacity-100 pb-4' : 'max-h-0 opacity-0 overflow-hidden'}`}>
          <div className="border-t pt-4">
            <div className="flex flex-col space-y-4">
              <Link to="/" className={`block text-base font-medium transition-colors ${isActive('/') ? 'text-primary' : 'text-gray-700 hover:text-primary'}`} onClick={() => setIsMobileMenuOpen(false)}>
                Home
              </Link>
              
              {/* About Section */}
              <div>
                <Link to="/about" className={`block text-base font-medium transition-colors mb-2 ${isActive('/about') ? 'text-primary' : 'text-gray-700 hover:text-primary'}`} onClick={() => setIsMobileMenuOpen(false)}>
                  About
                </Link>
                <div className="ml-4 space-y-2">
                  <Link to="/staff" className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    Our Staff
                  </Link>
                  <Link to="/programs" className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    Programs
                  </Link>
                </div>
              </div>

              {/* Services Section */}
              <div>
                <Link to="/services" className={`block text-base font-medium transition-colors mb-2 ${isActive('/services') ? 'text-primary' : 'text-gray-700 hover:text-primary'}`} onClick={() => setIsMobileMenuOpen(false)}>
                  Services
                </Link>
                <div className="ml-4 space-y-2">
                  <Link to="/pantry" className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    Pantry
                  </Link>
                  <Link to="/events" className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    Events
                  </Link>
                </div>
              </div>

              {/* Volunteer Section */}
              <div>
                <Link to="/experience" className={`block text-base font-medium transition-colors mb-2 ${isActive('/experience') ? 'text-primary' : 'text-gray-700 hover:text-primary'}`} onClick={() => setIsMobileMenuOpen(false)}>
                  Volunteer
                </Link>
                <div className="ml-4 space-y-2">
                  <Link to="/volunteer-opportunities" className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    Outreach Opportunities
                  </Link>
                  <Link to="/missions" className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    Missions
                  </Link>
                </div>
              </div>

              <Link to="/contact" className={`block text-base font-medium transition-colors ${isActive('/contact') ? 'text-primary' : 'text-gray-700 hover:text-primary'}`} onClick={() => setIsMobileMenuOpen(false)}>
                Contact
              </Link>

              <Link to="/partner" className={`block text-base font-medium transition-colors ${isActive('/partner') ? 'text-primary' : 'text-gray-700 hover:text-primary'}`} onClick={() => setIsMobileMenuOpen(false)}>
                Partner
              </Link>
              
              {/* Mobile My Account Section */}
              <div className="pt-4 border-t">
                <div className="text-base font-medium text-gray-700 mb-2">My Account</div>
                <div className="ml-4 space-y-2">
                  {accountDropdown.map(dropdownItem => dropdownItem.action ? <button key={dropdownItem.name} onClick={() => {
                  dropdownItem.action();
                  setIsMobileMenuOpen(false);
                }} className="block text-sm text-gray-600 hover:text-primary transition-colors">
                        {dropdownItem.name}
                      </button> : <Link key={dropdownItem.name} to={dropdownItem.href} className="block text-sm text-gray-600 hover:text-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                        {dropdownItem.name}
                      </Link>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>;
};
export default Header;