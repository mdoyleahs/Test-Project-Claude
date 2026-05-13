#!/usr/bin/env node

/**
 * Legacy Pattern Check Script
 * Fails if legacy patterns are detected in the codebase
 * Run in CI to prevent regression to old patterns
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { glob } from 'glob';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let hasErrors = false;
const errors = [];

// Check 1: No new files in src/services/mockData/
function checkMockDataFolder() {
  const mockDataPath = path.join(process.cwd(), 'src/services/mockData');
  
  if (fs.existsSync(mockDataPath)) {
    const files = fs.readdirSync(mockDataPath);
    
    // List of allowed legacy files (gradually reduce this list as migrations complete)
    const allowedLegacyFiles = [
      'simpleServiceMocks.ts',
      'index.ts',
      'adminServiceMocks.ts',
      'eventsMock.ts',
      'eventsServiceMock.ts',
      'missionsMock.ts',
      'profileMock.ts',
      'userMocks.ts',
      'donationsServiceMock.ts', // Will be removed after cleanup
      'mockAppSettings.ts',
      'mockDonationsService.ts',
      'mockEventsService.ts',
      'mockNewsletters.ts',
      'mockPartners.ts',
      'mockWaivers.ts',
      'volunteerServiceMock.ts'
    ];
    
    const newFiles = files.filter(file => !allowedLegacyFiles.includes(file));
    
    if (newFiles.length > 0) {
      hasErrors = true;
      errors.push({
        type: 'MOCK_DATA_FOLDER',
        message: `New files detected in src/services/mockData/: ${newFiles.join(', ')}`,
        fix: 'Use per-feature repo.mock.ts instead of adding files to mockData folder'
      });
    }
  }
}

// Check 2: No HARD_CODED_MOCK_DATA comments in components
async function checkHardCodedMockData() {
  const componentFiles = await glob('src/components/**/*.{ts,tsx,js,jsx}');
  const featureFiles = await glob('src/features/**/*.{ts,tsx,js,jsx}');
  const pageFiles = await glob('src/pages/**/*.{ts,tsx,js,jsx}');
  
  const allFiles = [...componentFiles, ...featureFiles, ...pageFiles];
  
  allFiles.forEach(filePath => {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    if (content.includes('// HARD_CODED_MOCK_DATA') || content.includes('//HARD_CODED_MOCK_DATA')) {
      hasErrors = true;
      errors.push({
        type: 'HARD_CODED_MOCK',
        message: `Hard-coded mock data found in: ${filePath}`,
        fix: 'Move mock data to the feature\'s repo.mock.ts file'
      });
    }
  });
}

// Check 3: No imports from legacy service patterns
async function checkLegacyImports() {
  const sourceFiles = await glob('src/**/*.{ts,tsx,js,jsx}', {
    ignore: [
      'src/services/**/*',
      'src/types/**/*'
    ]
  });
  
  const legacyPatterns = [
    /from ['"].*\/services\/mockData\//,
    /from ['"].*\/services\/.*Service['"]/,
    /getDataSource\(\)/,
    /DATA_SOURCE/
  ];
  
  const patternNames = [
    'mockData imports',
    'legacy service imports',
    'getDataSource() calls',
    'DATA_SOURCE references'
  ];
  
  sourceFiles.forEach(filePath => {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    legacyPatterns.forEach((pattern, index) => {
      if (pattern.test(content)) {
        // Allow some exceptions during migration
        const isAllowedException = 
          filePath.includes('src/services/') ||
          filePath.includes('src/components/') && patternNames[index] === 'legacy service imports';
        
        if (!isAllowedException) {
          hasErrors = true;
          errors.push({
            type: 'LEGACY_IMPORT',
            message: `Legacy pattern "${patternNames[index]}" found in: ${filePath}`,
            fix: 'Use feature repository pattern instead'
          });
        }
      }
    });
  });
}

// Check 4: Verify migrated features follow new pattern
function checkMigratedFeatures() {
  const migratedFeatures = ['events', 'donations'];
  
  migratedFeatures.forEach(feature => {
    const featurePath = path.join(process.cwd(), 'src/features', feature);
    
    if (fs.existsSync(featurePath)) {
      const requiredFiles = [
        'domain.ts',
        'repo.interface.ts',
        'repo.mock.ts',
        'repo.current.ts',
        'hooks.ts'
      ];
      
      const missingFiles = requiredFiles.filter(file => 
        !fs.existsSync(path.join(featurePath, file))
      );
      
      if (missingFiles.length > 0) {
        hasErrors = true;
        errors.push({
          type: 'INCOMPLETE_MIGRATION',
          message: `Feature "${feature}" missing required files: ${missingFiles.join(', ')}`,
          fix: 'Complete the repository pattern migration for this feature'
        });
      }
    }
  });
}

// Run all checks
console.log('🔍 Checking for legacy patterns...\n');

checkMockDataFolder();
await checkHardCodedMockData();
await checkLegacyImports();
checkMigratedFeatures();

// Report results
if (hasErrors) {
  console.log('❌ Legacy pattern violations found:\n');
  errors.forEach((error, index) => {
    console.log(`${index + 1}. [${error.type}]`);
    console.log(`   ${error.message}`);
    console.log(`   Fix: ${error.fix}\n`);
  });
  
  console.log(`Total violations: ${errors.length}`);
  console.log('\n📚 See CLAUDE.md for migration guidelines');
  process.exit(1);
} else {
  console.log('✅ No legacy patterns detected');
  console.log('All code follows the new repository pattern');
  process.exit(0);
}