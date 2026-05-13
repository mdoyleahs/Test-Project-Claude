#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';

interface AuthFeature {
  name: string;
  displayName: string;
  sourcePage: string;
  description: string;
}

const authFeatures: AuthFeature[] = [
  {
    name: 'register',
    displayName: 'Register',
    sourcePage: 'Register.tsx',
    description: 'User registration and account creation'
  },
  {
    name: 'quick-register',
    displayName: 'QuickRegister',
    sourcePage: 'QuickRegister.tsx',
    description: 'Quick registration flow with minimal fields'
  },
  {
    name: 'complete-profile',
    displayName: 'CompleteProfile',
    sourcePage: 'CompleteProfile.tsx',
    description: 'Profile completion after initial registration'
  },
  {
    name: 'email-confirmation',
    displayName: 'EmailConfirmation',
    sourcePage: 'EmailConfirmation.tsx',
    description: 'Email verification and confirmation handling'
  }
];

function createFeatureStructure(feature: AuthFeature) {
  const featurePath = path.join('src', 'features', feature.name);
  
  // Create stories.md
  const storiesContent = `# ${feature.displayName} Feature

## Description
${feature.description}

## User Stories
Request for the updated stories/PRD from the user and wait for their response.`;
  
  fs.writeFileSync(path.join(featurePath, 'stories.md'), storiesContent);
  
  // Create database.md
  const databaseContent = `Request for the updated schema from the user and wait for their response.`;
  fs.writeFileSync(path.join(featurePath, 'database.md'), databaseContent);
  
  // Create domain.ts
  const domainContent = `// Domain types for ${feature.displayName}
export interface ${feature.displayName}Data {
  // To be defined based on requirements
  [key: string]: any;
}`;
  fs.writeFileSync(path.join(featurePath, 'domain.ts'), domainContent);
  
  // Create repo.interface.ts
  const repoInterfaceContent = `import { ${feature.displayName}Data } from './domain';

export interface ${feature.displayName}Repository {
  // Define repository methods based on requirements
  getData(): Promise<${feature.displayName}Data>;
}`;
  fs.writeFileSync(path.join(featurePath, 'repo.interface.ts'), repoInterfaceContent);
  
  // Create repo.mock.ts
  const repoMockContent = `import { ${feature.displayName}Repository } from './repo.interface';
import { ${feature.displayName}Data } from './domain';

export class Mock${feature.displayName}Repository implements ${feature.displayName}Repository {
  async getData(): Promise<${feature.displayName}Data> {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 100));
    return {};
  }
}`;
  fs.writeFileSync(path.join(featurePath, 'repo.mock.ts'), repoMockContent);
  
  // Create repo.supabase.ts
  const repoSupabaseContent = `import { ${feature.displayName}Repository } from './repo.interface';
import { ${feature.displayName}Data } from './domain';

export class Supabase${feature.displayName}Repository implements ${feature.displayName}Repository {
  async getData(): Promise<${feature.displayName}Data> {
    throw new Error('Supabase implementation pending database schema');
  }
}`;
  fs.writeFileSync(path.join(featurePath, 'repo.supabase.ts'), repoSupabaseContent);
  
  // Create repo.current.ts
  const repoCurrentContent = `import { ${feature.displayName}Repository } from './repo.interface';
import { Mock${feature.displayName}Repository } from './repo.mock';
import { Supabase${feature.displayName}Repository } from './repo.supabase';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

export const ${feature.name.replace(/-/g, '')}Repository: ${feature.displayName}Repository = useMock
  ? new Mock${feature.displayName}Repository()
  : new Supabase${feature.displayName}Repository();`;
  fs.writeFileSync(path.join(featurePath, 'repo.current.ts'), repoCurrentContent);
  
  // Create hooks.ts
  const hooksContent = `import { useQuery } from '@tanstack/react-query';
import { ${feature.name.replace(/-/g, '')}Repository } from './repo.current';

export function use${feature.displayName}Data() {
  return useQuery({
    queryKey: ['${feature.name}-data'],
    queryFn: () => ${feature.name.replace(/-/g, '')}Repository.getData(),
  });
}`;
  fs.writeFileSync(path.join(featurePath, 'hooks.ts'), hooksContent);
  
  // Copy and rename the source page if it exists
  const sourcePath = path.join('src', 'pages', feature.sourcePage);
  if (fs.existsSync(sourcePath)) {
    const pageContent = fs.readFileSync(sourcePath, 'utf-8');
    // Update component name
    const updatedContent = pageContent
      .replace(/const \w+ = /, `const ${feature.displayName}Page = `)
      .replace(/export default \w+;?/, `export default ${feature.displayName}Page;`);
    
    fs.writeFileSync(
      path.join(featurePath, `${feature.displayName}Page.tsx`),
      updatedContent
    );
  } else {
    // Create a placeholder page
    const pageContent = `import React from 'react';

const ${feature.displayName}Page = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold">${feature.displayName}</h1>
      <p>Page implementation pending</p>
    </div>
  );
};

export default ${feature.displayName}Page;`;
    fs.writeFileSync(
      path.join(featurePath, `${feature.displayName}Page.tsx`),
      pageContent
    );
  }
  
  // Create README.md
  const readmeContent = `# ${feature.displayName} Feature

## Overview
${feature.description}

## Status
- ⏸️ Blocked: Awaiting stories and database schema from user

## Files
- \`stories.md\` - User stories (placeholder)
- \`database.md\` - Database schema (placeholder)
- \`domain.ts\` - Domain types
- \`repo.*.ts\` - Repository pattern implementation
- \`hooks.ts\` - React Query hooks
- \`${feature.displayName}Page.tsx\` - Page component
- \`README.md\` - This file`;
  fs.writeFileSync(path.join(featurePath, 'README.md'), readmeContent);
  
  console.log(`✅ Created feature: ${feature.name}`);
}

// Main execution
authFeatures.forEach(feature => {
  createFeatureStructure(feature);
});

console.log('\n✨ Auth feature migration complete!');