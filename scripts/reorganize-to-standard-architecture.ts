#!/usr/bin/env node
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

interface FeatureMapping {
  from: string;
  to: string;
  type: 'page' | 'feature' | 'component' | 'skip';
}

class ProjectReorganizer {
  private rootDir: string;
  private srcDir: string;
  private backupDir: string;
  private featureMappings: FeatureMapping[] = [];
  private importMappings: Map<string, string> = new Map();

  constructor() {
    this.rootDir = path.resolve(process.cwd());
    this.srcDir = path.join(this.rootDir, 'src');
    this.backupDir = path.join(this.rootDir, '.backup', new Date().toISOString().split('T')[0]);
  }

  async run() {
    console.log('🚀 Starting Project Reorganization...\n');

    try {
      await this.createBackup();
      await this.analyzeFeaturesAndCreateMappings();
      await this.createNewStructure();
      await this.moveFiles();
      await this.updateImports();
      await this.updateRouter();
      await this.cleanupOldStructure();
      await this.generateReport();

      console.log('\n✅ Reorganization Complete!');
      console.log(`📁 Backup created at: ${this.backupDir}`);
      console.log('\n🔍 Please review the changes and test your application.');
    } catch (error) {
      console.error('\n❌ Error during reorganization:', error);
      console.log('💡 Your backup is at:', this.backupDir);
      process.exit(1);
    }
  }

  private async createBackup() {
    console.log('📦 Creating backup...');

    // Create backup directory
    fs.mkdirSync(this.backupDir, { recursive: true });

    // Copy entire src directory
    execSync(`cp -r ${this.srcDir} ${this.backupDir}/`, { stdio: 'inherit' });

    // Save current package.json
    execSync(`cp ${path.join(this.rootDir, 'package.json')} ${this.backupDir}/`, { stdio: 'inherit' });

    console.log('✅ Backup created\n');
  }

  private async analyzeFeaturesAndCreateMappings() {
    console.log('🔍 Analyzing current features...\n');

    const featuresDir = path.join(this.srcDir, 'features');
    const features = fs.readdirSync(featuresDir);

    features.forEach(feature => {
      const mapping = this.categorizeFeature(feature);
      this.featureMappings.push(mapping);

      // Store import mapping for later
      if (mapping.type !== 'skip') {
        this.importMappings.set(
          `src/features/${feature}`,
          mapping.to
        );
      }
    });

    // Display categorization
    console.log('📊 Feature Categorization:');
    console.log('------------------------');

    const pages = this.featureMappings.filter(m => m.type === 'page');
    const featureModules = this.featureMappings.filter(m => m.type === 'feature');
    const skipped = this.featureMappings.filter(m => m.type === 'skip');

    console.log(`\n📄 Pages (${pages.length}):`);
    pages.forEach(p => console.log(`  - ${p.from} → ${p.to}`));

    console.log(`\n🔧 Features (${featureModules.length}):`);
    featureModules.forEach(f => console.log(`  - ${f.from} → ${f.to}`));

    if (skipped.length > 0) {
      console.log(`\n⏭️  Skipped (${skipped.length}):`);
      skipped.forEach(s => console.log(`  - ${s.from}`));
    }

    console.log('\n');
  }

  private categorizeFeature(feature: string): FeatureMapping {
    // Page categorization
    const pageFeatures = [
      'home', 'about', 'contact', 'help', 'not-found',
      'login', 'register', 'quick-register', 'complete-profile', 'email-confirmation',
      'profile', 'dashboard', 'events', 'donations', 'missions',
      'volunteer-opportunities', 'volunteer-opportunity-detail',
      'pantry', 'food-pantry', 'clothing-pantry',
      'services', 'programs', 'experience', 'staff', 'partner'
    ];

    // Admin dashboard pages
    if (feature.startsWith('admin-dashboard')) {
      if (feature === 'admin-dashboard') {
        return { from: feature, to: 'src/pages/admin/Dashboard', type: 'page' };
      }
      const subFeature = feature.replace('admin-dashboard-', '');
      const pageName = this.toPascalCase(subFeature);
      return { from: feature, to: `src/pages/admin/${pageName}`, type: 'page' };
    }

    // User dashboard pages
    if (feature.startsWith('user-dashboard')) {
      const subFeature = feature.replace('user-dashboard-', '');
      const pageName = this.toPascalCase(subFeature);
      return { from: feature, to: `src/pages/user/${pageName}`, type: 'page' };
    }

    // Auth pages
    if (['login', 'register', 'quick-register', 'complete-profile', 'email-confirmation'].includes(feature)) {
      const pageName = this.toPascalCase(feature);
      return { from: feature, to: `src/pages/auth/${pageName}`, type: 'page' };
    }

    // Public pages
    if (['home', 'about', 'contact', 'help', 'not-found', 'services', 'programs', 'experience', 'staff', 'partner'].includes(feature)) {
      const pageName = this.toPascalCase(feature);
      return { from: feature, to: `src/pages/public/${pageName}`, type: 'page' };
    }

    // User pages
    if (['profile', 'dashboard'].includes(feature)) {
      const pageName = this.toPascalCase(feature);
      return { from: feature, to: `src/pages/user/${pageName}`, type: 'page' };
    }

    // Feature modules (business logic)
    if (['auth', 'donations', 'events', 'missions', 'volunteer-opportunities', 'volunteer-opportunity-detail', 'pantry', 'food-pantry', 'clothing-pantry'].includes(feature)) {
      // Consolidate pantry features
      if (feature.includes('pantry')) {
        return { from: feature, to: 'src/modules/pantry', type: 'feature' };
      }
      if (feature.includes('volunteer')) {
        return { from: feature, to: 'src/modules/volunteers', type: 'feature' };
      }
      return { from: feature, to: `src/modules/${feature}`, type: 'feature' };
    }

    // Test or utility features to skip
    if (feature === 'test-connection') {
      return { from: feature, to: '', type: 'skip' };
    }

    // Default: treat as a page
    const pageName = this.toPascalCase(feature);
    return { from: feature, to: `src/pages/public/${pageName}`, type: 'page' };
  }

  private toPascalCase(str: string): string {
    return str
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
  }

  private async createNewStructure() {
    console.log('🏗️  Creating new folder structure...\n');

    const newDirs = [
      'src/app',
      'src/pages/public',
      'src/pages/auth',
      'src/pages/user',
      'src/pages/admin',
      'src/modules/auth/components',
      'src/modules/auth/hooks',
      'src/modules/auth/services',
      'src/modules/auth/types',
      'src/modules/donations/components',
      'src/modules/donations/hooks',
      'src/modules/donations/services',
      'src/modules/donations/types',
      'src/modules/events/components',
      'src/modules/events/hooks',
      'src/modules/events/services',
      'src/modules/events/types',
      'src/modules/missions/components',
      'src/modules/missions/hooks',
      'src/modules/missions/services',
      'src/modules/missions/types',
      'src/modules/volunteers/components',
      'src/modules/volunteers/hooks',
      'src/modules/volunteers/services',
      'src/modules/volunteers/types',
      'src/modules/pantry/components',
      'src/modules/pantry/hooks',
      'src/modules/pantry/services',
      'src/modules/pantry/types',
      'src/api/endpoints',
      'src/api/hooks',
      'src/components/ui',
      'src/components/layout',
      'src/components/common',
      'src/lib/utils',
      'src/lib/constants',
      'src/lib/validators',
      'src/types',
      'src/styles'
    ];

    newDirs.forEach(dir => {
      const fullPath = path.join(this.rootDir, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
        console.log(`  📁 Created: ${dir}`);
      }
    });

    console.log('\n✅ New structure created\n');
  }

  private async moveFiles() {
    console.log('📦 Moving files to new locations...\n');

    for (const mapping of this.featureMappings) {
      if (mapping.type === 'skip') continue;

      const fromPath = path.join(this.srcDir, 'features', mapping.from);
      const toPath = path.join(this.rootDir, mapping.to);

      if (fs.existsSync(fromPath)) {
        // Create target directory if needed
        fs.mkdirSync(toPath, { recursive: true });

        if (mapping.type === 'page') {
          // For pages, we'll consolidate the main component
          this.movePageFiles(fromPath, toPath, mapping.from);
        } else if (mapping.type === 'feature') {
          // For features/modules, move all contents
          this.moveFeatureFiles(fromPath, toPath, mapping.from);
        }
      }
    }

    // Move App.tsx to src/app/
    if (fs.existsSync(path.join(this.srcDir, 'App.tsx'))) {
      fs.renameSync(
        path.join(this.srcDir, 'App.tsx'),
        path.join(this.srcDir, 'app', 'App.tsx')
      );
      console.log('  ✅ Moved App.tsx to src/app/');
    }

    // Move main.tsx to src/app/
    if (fs.existsSync(path.join(this.srcDir, 'main.tsx'))) {
      fs.renameSync(
        path.join(this.srcDir, 'main.tsx'),
        path.join(this.srcDir, 'app', 'main.tsx')
      );
      console.log('  ✅ Moved main.tsx to src/app/');
    }

    // Move existing components/ui to stay put (already in right place)
    console.log('  ✅ components/ui already in correct location');

    // Move contexts to app/providers
    if (fs.existsSync(path.join(this.srcDir, 'contexts'))) {
      fs.mkdirSync(path.join(this.srcDir, 'app', 'providers'), { recursive: true });
      execSync(`mv ${path.join(this.srcDir, 'contexts')}/* ${path.join(this.srcDir, 'app', 'providers')}/`, { stdio: 'pipe' });
      console.log('  ✅ Moved contexts to src/app/providers/');
    }

    console.log('\n✅ Files moved\n');
  }

  private movePageFiles(fromPath: string, toPath: string, featureName: string) {
    // Find the main page component
    const possibleNames = [
      `${this.toPascalCase(featureName)}Page.tsx`,
      `${this.toPascalCase(featureName)}.tsx`,
      'index.tsx',
      'Page.tsx'
    ];

    for (const fileName of possibleNames) {
      const filePath = path.join(fromPath, fileName);
      if (fs.existsSync(filePath)) {
        const newFileName = `${this.toPascalCase(featureName)}Page.tsx`;
        fs.copyFileSync(filePath, path.join(toPath, newFileName));
        console.log(`  📄 Moved page: ${featureName} → ${toPath}/${newFileName}`);

        // Also move any associated files (hooks, types, etc) to the appropriate module
        this.moveAssociatedFiles(fromPath, featureName);
        break;
      }
    }
  }

  private moveFeatureFiles(fromPath: string, toPath: string, featureName: string) {
    // Move all contents to the module directory
    const files = fs.readdirSync(fromPath);

    files.forEach(file => {
      const srcFile = path.join(fromPath, file);
      const stat = fs.statSync(srcFile);

      if (stat.isDirectory()) {
        // Move subdirectories
        const targetDir = path.join(toPath, file);
        fs.mkdirSync(targetDir, { recursive: true });
        execSync(`cp -r ${srcFile}/* ${targetDir}/`, { stdio: 'pipe' });
      } else {
        // Categorize and move files
        if (file.includes('hook') || file.includes('Hook')) {
          fs.copyFileSync(srcFile, path.join(toPath, 'hooks', file));
        } else if (file.includes('service') || file.includes('Service') || file.includes('repo')) {
          fs.copyFileSync(srcFile, path.join(toPath, 'services', file));
        } else if (file.includes('type') || file.includes('Type') || file.includes('domain')) {
          fs.copyFileSync(srcFile, path.join(toPath, 'types', file));
        } else if (file.endsWith('.tsx') && !file.includes('Page')) {
          fs.copyFileSync(srcFile, path.join(toPath, 'components', file));
        } else {
          fs.copyFileSync(srcFile, path.join(toPath, file));
        }
      }
    });

    console.log(`  🔧 Moved module: ${featureName} → ${toPath}`);
  }

  private moveAssociatedFiles(fromPath: string, featureName: string) {
    // Determine which module this page belongs to
    let targetModule = '';

    if (featureName.includes('donation')) targetModule = 'donations';
    else if (featureName.includes('event')) targetModule = 'events';
    else if (featureName.includes('volunteer')) targetModule = 'volunteers';
    else if (featureName.includes('pantry')) targetModule = 'pantry';
    else if (featureName.includes('mission')) targetModule = 'missions';
    else if (['login', 'register', 'complete-profile'].includes(featureName)) targetModule = 'auth';

    if (!targetModule) return;

    const modulePath = path.join(this.srcDir, 'modules', targetModule);
    const files = fs.readdirSync(fromPath);

    files.forEach(file => {
      const srcFile = path.join(fromPath, file);
      if (file.includes('hook') || file.includes('Hook')) {
        fs.copyFileSync(srcFile, path.join(modulePath, 'hooks', file));
      } else if (file.includes('service') || file.includes('repo')) {
        fs.copyFileSync(srcFile, path.join(modulePath, 'services', file));
      } else if (file.includes('type') || file.includes('domain')) {
        fs.copyFileSync(srcFile, path.join(modulePath, 'types', file));
      }
    });
  }

  private async updateImports() {
    console.log('🔄 Updating import statements...\n');

    const allFiles = this.getAllTypeScriptFiles(this.srcDir);
    let updatedCount = 0;

    for (const file of allFiles) {
      let content = fs.readFileSync(file, 'utf-8');
      let hasChanges = false;

      // Update feature imports
      this.importMappings.forEach((newPath, oldPath) => {
        const oldImportPattern = new RegExp(`from ['"](\\.\\./)*${oldPath}`, 'g');
        if (oldImportPattern.test(content)) {
          content = content.replace(oldImportPattern, `from '${newPath}`);
          hasChanges = true;
        }
      });

      // Update App import
      if (content.includes("from './App'") || content.includes('from "./App"')) {
        content = content.replace(/from ['"]\.\/App['"]/g, "from './app/App'");
        hasChanges = true;
      }

      // Update contexts imports
      if (content.includes('contexts/')) {
        content = content.replace(/from ['"](\.\.\/)*(\.\/)?contexts\//g, "from '$1app/providers/");
        hasChanges = true;
      }

      if (hasChanges) {
        fs.writeFileSync(file, content);
        updatedCount++;
      }
    }

    console.log(`✅ Updated imports in ${updatedCount} files\n`);
  }

  private getAllTypeScriptFiles(dir: string): string[] {
    const files: string[] = [];

    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        files.push(...this.getAllTypeScriptFiles(fullPath));
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        files.push(fullPath);
      }
    }

    return files;
  }

  private async updateRouter() {
    console.log('📝 Creating new Router.tsx...\n');

    const routerContent = `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './providers/AuthContext';
import ProtectedRoute from '../components/auth/ProtectedRoute';

// Public Pages
import HomePage from '../pages/public/HomePage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import EventsPage from '../pages/public/EventsPage';
import DonationsPage from '../pages/public/DonationsPage';
import ServicesPage from '../pages/public/ServicesPage';
import ProgramsPage from '../pages/public/ProgramsPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import CompleteProfilePage from '../pages/auth/CompleteProfilePage';
import EmailConfirmationPage from '../pages/auth/EmailConfirmationPage';

// User Pages
import DashboardPage from '../pages/user/DashboardPage';
import ProfilePage from '../pages/user/ProfilePage';

// Admin Pages
import AdminDashboardPage from '../pages/admin/DashboardPage';
import AdminUsersPage from '../pages/admin/UserManagementPage';
import AdminDonationsPage from '../pages/admin/DonationsPage';
import AdminEventsPage from '../pages/admin/EventsPage';

export default function Router() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/donations" element={<DonationsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/programs" element={<ProgramsPage />} />

          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/complete-profile" element={<CompleteProfilePage />} />
          <Route path="/confirm-email" element={<EmailConfirmationPage />} />

          {/* Protected User Routes */}
          <Route element={<ProtectedRoute allowedRoles={['user', 'admin']} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/donations" element={<AdminDonationsPage />} />
            <Route path="/admin/events" element={<AdminEventsPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
`;

    fs.writeFileSync(path.join(this.srcDir, 'app', 'Router.tsx'), routerContent);
    console.log('✅ Router.tsx created\n');
  }

  private async cleanupOldStructure() {
    console.log('🧹 Cleaning up old structure...\n');

    // Remove old features directory
    const oldFeaturesDir = path.join(this.srcDir, 'features');
    if (fs.existsSync(oldFeaturesDir)) {
      execSync(`rm -rf ${oldFeaturesDir}`, { stdio: 'pipe' });
      console.log('  ✅ Removed old features directory');
    }

    // Remove old contexts directory
    const oldContextsDir = path.join(this.srcDir, 'contexts');
    if (fs.existsSync(oldContextsDir)) {
      execSync(`rm -rf ${oldContextsDir}`, { stdio: 'pipe' });
      console.log('  ✅ Removed old contexts directory');
    }

    // Remove legacy services if they exist
    const servicesDir = path.join(this.srcDir, 'services');
    if (fs.existsSync(servicesDir)) {
      const legacyFiles = ['serviceFactory.ts', 'config.ts', 'mockData'];
      legacyFiles.forEach(file => {
        const filePath = path.join(servicesDir, file);
        if (fs.existsSync(filePath)) {
          execSync(`rm -rf ${filePath}`, { stdio: 'pipe' });
          console.log(`  ✅ Removed legacy: ${file}`);
        }
      });
    }

    console.log('\n✅ Cleanup complete\n');
  }

  private async generateReport() {
    console.log('📊 Generating reorganization report...\n');

    const report = `
# Project Reorganization Report
Generated: ${new Date().toISOString()}

## New Structure Overview

\`\`\`
src/
├── app/                    # Application setup
│   ├── App.tsx
│   ├── Router.tsx
│   └── providers/          # Context providers
├── pages/                  # Route components
│   ├── public/            # Public pages
│   ├── auth/              # Authentication pages
│   ├── user/              # User dashboard pages
│   └── admin/             # Admin dashboard pages
├── modules/               # Business logic modules
│   ├── auth/
│   ├── donations/
│   ├── events/
│   ├── missions/
│   ├── volunteers/
│   └── pantry/
├── components/            # Shared components
│   ├── ui/               # Design system
│   ├── layout/           # Layout components
│   └── common/           # Common components
├── api/                   # API layer
│   ├── client.ts
│   ├── endpoints/
│   └── hooks/
├── lib/                   # Utilities
│   ├── utils/
│   ├── constants/
│   └── validators/
└── types/                 # TypeScript types
\`\`\`

## Migration Summary

- **Total Features Processed**: ${this.featureMappings.length}
- **Pages Created**: ${this.featureMappings.filter(m => m.type === 'page').length}
- **Modules Created**: ${this.featureMappings.filter(m => m.type === 'feature').length}
- **Features Skipped**: ${this.featureMappings.filter(m => m.type === 'skip').length}

## Next Steps

1. **Update App.tsx imports** - Update the main App component to use the new Router
2. **Test all routes** - Ensure all pages load correctly
3. **Consolidate duplicate code** - Many admin/user dashboard pages have similar code
4. **Remove unused code** - Clean up any remaining legacy code
5. **Update documentation** - Update README and other docs to reflect new structure

## Backup Location
${this.backupDir}

## Commands to Run
\`\`\`bash
npm install
npm run dev
\`\`\`
`;

    fs.writeFileSync(path.join(this.rootDir, 'REORGANIZATION_REPORT.md'), report);
    console.log('✅ Report saved to REORGANIZATION_REPORT.md\n');
  }
}

// Run the reorganizer
const reorganizer = new ProjectReorganizer();
reorganizer.run().catch(console.error);