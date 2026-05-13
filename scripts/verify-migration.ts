#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

interface VerificationResult {
  feature: string;
  hasRequiredFiles: boolean;
  missingFiles: string[];
  hasLegacyImports: boolean;
  legacyImports: string[];
  routerUpdated: boolean;
  hasPlaceholders: boolean;
  placeholderFiles: string[];
  status: 'complete' | 'incomplete' | 'blocked';
}

const REQUIRED_FILES = [
  'stories.md',
  'database.md',
  'domain.ts',
  'repo.interface.ts',
  'repo.mock.ts',
  'repo.supabase.ts',
  'repo.current.ts',
  'hooks.ts',
  'README.md'
];

const PLACEHOLDER_TEXT = "Request for the updated";

function checkFeature(featurePath: string): VerificationResult {
  const feature = path.basename(featurePath);
  const result: VerificationResult = {
    feature,
    hasRequiredFiles: true,
    missingFiles: [],
    hasLegacyImports: false,
    legacyImports: [],
    routerUpdated: false,
    hasPlaceholders: false,
    placeholderFiles: [],
    status: 'complete'
  };

  // Check for required files
  const missingFiles = REQUIRED_FILES.filter(file => {
    const filePath = path.join(featurePath, file);
    return !fs.existsSync(filePath);
  });

  if (missingFiles.length > 0) {
    result.hasRequiredFiles = false;
    result.missingFiles = missingFiles;
  }

  // Check for feature page file
  const featurePageFiles = fs.readdirSync(featurePath).filter(f => f.endsWith('Page.tsx'));
  if (featurePageFiles.length === 0 && feature !== 'not-found') {
    result.missingFiles.push('*Page.tsx');
    result.hasRequiredFiles = false;
  }

  // Check for placeholders in stories and database files
  ['stories.md', 'database.md'].forEach(file => {
    const filePath = path.join(featurePath, file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      if (content.includes(PLACEHOLDER_TEXT)) {
        result.hasPlaceholders = true;
        result.placeholderFiles.push(file);
      }
    }
  });

  // Check for legacy imports in feature files
  const tsFiles = fs.readdirSync(featurePath)
    .filter(f => f.endsWith('.ts') || f.endsWith('.tsx'))
    .map(f => path.join(featurePath, f));

  tsFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf-8');
    const legacyPatterns = [
      /from\s+['"].*\/services\/mockData/,
      /from\s+['"].*\/services\/.*Service['"]/,
      /from\s+['"].*\/data\/mock/,
      /\/\/\s*HARD_CODED_MOCK_DATA/
    ];

    legacyPatterns.forEach(pattern => {
      if (pattern.test(content)) {
        result.hasLegacyImports = true;
        result.legacyImports.push(`${path.basename(file)}: ${pattern.source}`);
      }
    });
  });

  // Check if router is updated (simplified check)
  try {
    const appContent = fs.readFileSync('src/App.tsx', 'utf-8');
    const featureName = feature.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
    if (appContent.includes(`./features/${feature}/`) || 
        appContent.includes(`/features/${feature}/`)) {
      result.routerUpdated = true;
    }
  } catch (e) {
    // Router check failed
  }

  // Determine status
  if (result.hasPlaceholders) {
    result.status = 'blocked';
  } else if (!result.hasRequiredFiles || result.hasLegacyImports) {
    result.status = 'incomplete';
  } else {
    result.status = 'complete';
  }

  return result;
}

function main() {
  console.log('🔍 Verifying Feature Migration Status\n');
  console.log('=' .repeat(80));

  const featuresDir = 'src/features';
  const features = fs.readdirSync(featuresDir)
    .filter(f => fs.statSync(path.join(featuresDir, f)).isDirectory())
    .sort();

  const results = features.map(f => checkFeature(path.join(featuresDir, f)));

  // Summary statistics
  const complete = results.filter(r => r.status === 'complete').length;
  const incomplete = results.filter(r => r.status === 'incomplete').length;
  const blocked = results.filter(r => r.status === 'blocked').length;

  console.log('\n📊 Summary:');
  console.log(`  Total Features: ${results.length}`);
  console.log(`  ✅ Complete: ${complete}`);
  console.log(`  ⚠️  Incomplete: ${incomplete}`);
  console.log(`  🚫 Blocked: ${blocked}`);

  // Detailed results
  console.log('\n📋 Feature Details:');
  console.log('-'.repeat(80));

  results.forEach(r => {
    const statusIcon = r.status === 'complete' ? '✅' : 
                       r.status === 'blocked' ? '🚫' : '⚠️';
    
    console.log(`\n${statusIcon} ${r.feature}`);
    
    if (r.missingFiles.length > 0) {
      console.log(`  Missing files: ${r.missingFiles.join(', ')}`);
    }
    
    if (r.hasLegacyImports) {
      console.log(`  Legacy imports found:`);
      r.legacyImports.forEach(imp => console.log(`    - ${imp}`));
    }
    
    if (r.hasPlaceholders) {
      console.log(`  Placeholder files: ${r.placeholderFiles.join(', ')}`);
    }
    
    if (!r.routerUpdated && r.feature !== 'not-found') {
      console.log(`  Router: Not updated`);
    }
  });

  // Check for legacy files
  console.log('\n🗑️  Legacy Files Check:');
  console.log('-'.repeat(80));

  const legacyPaths = [
    'src/services/mockData',
    'src/data/mock*.ts',
    '.archive'
  ];

  legacyPaths.forEach(pathPattern => {
    try {
      const files = execSync(`find ${pathPattern} 2>/dev/null || true`, { encoding: 'utf-8' })
        .trim()
        .split('\n')
        .filter(Boolean);
      
      if (files.length > 0) {
        console.log(`\n  ${pathPattern}: ${files.length} files found`);
      }
    } catch (e) {
      // Path doesn't exist
    }
  });

  // Exit code based on results
  if (incomplete > 0 || blocked > 0) {
    process.exit(1);
  }
}

main();