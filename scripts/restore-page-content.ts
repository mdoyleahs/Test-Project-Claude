#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';

interface PageMapping {
  feature: string;
  legacyFile: string;
}

const pageMappings: PageMapping[] = [
  { feature: 'about', legacyFile: 'About.tsx' },
  { feature: 'programs', legacyFile: 'Programs.tsx' },
  { feature: 'services', legacyFile: 'Services.tsx' },
  { feature: 'contact', legacyFile: 'Contact.tsx' },
  { feature: 'partner', legacyFile: 'Partner.tsx' },
  { feature: 'help', legacyFile: 'Help.tsx' },
  { feature: 'experience', legacyFile: 'Experience.tsx' },
  { feature: 'pantry', legacyFile: 'Pantry.tsx' },
  { feature: 'food-pantry', legacyFile: 'FoodPantry.tsx' },
  { feature: 'clothing-pantry', legacyFile: 'ClothingPantry.tsx' },
  { feature: 'volunteer-opportunities', legacyFile: 'VolunteerOpportunities.tsx' },
  { feature: 'volunteer-opportunity-detail', legacyFile: 'VolunteerOpportunityDetail.tsx' },
  { feature: 'missions', legacyFile: 'Missions.tsx' },
  { feature: 'profile', legacyFile: 'Profile.tsx' },
  { feature: 'not-found', legacyFile: 'NotFound.tsx' },
];

function getPageComponentName(featureName: string): string {
  return featureName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('') + 'Page';
}

function restorePage(mapping: PageMapping) {
  const legacyPath = path.join('legacy', '2025-09-04', 'pages', mapping.legacyFile);
  const featurePath = path.join('src', 'features', mapping.feature);
  const pageName = getPageComponentName(mapping.feature);
  const pageFile = path.join(featurePath, `${pageName}.tsx`);

  if (!fs.existsSync(legacyPath)) {
    console.log(`⚠️  Legacy file not found: ${legacyPath}`);
    return;
  }

  // Read the legacy content
  let content = fs.readFileSync(legacyPath, 'utf-8');
  
  // Update the component name
  const oldComponentName = path.basename(mapping.legacyFile, '.tsx');
  
  // Replace component name in the content
  content = content.replace(
    new RegExp(`const ${oldComponentName}(?:: React\\.FC)? = `, 'g'),
    `const ${pageName} = `
  );
  
  // Replace export statement
  content = content.replace(
    new RegExp(`export default ${oldComponentName};?`, 'g'),
    `export default ${pageName};`
  );

  // Write to feature page
  fs.writeFileSync(pageFile, content);
  console.log(`✅ Restored: ${mapping.feature} -> ${pageName}`);
}

// Main execution
console.log('🔄 Restoring Page Content from Legacy Files\n');
console.log('=' .repeat(60));

pageMappings.forEach(mapping => {
  restorePage(mapping);
});

console.log('\n' + '=' .repeat(60));
console.log('✨ Page content restoration complete!');