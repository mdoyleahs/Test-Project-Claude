#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';

// Request lines to skip files containing them
const SKIP_PATTERNS = [
  'Request for the updated schema from the user and wait for their response.',
  'Request for the updated stories/PRD from the user and wait for their response.'
];

// Helper to check if file contains skip patterns
function shouldSkipFile(content: string): boolean {
  return SKIP_PATTERNS.some(pattern => content.includes(pattern));
}

// Helper to extract feature name from path
function getFeatureName(filePath: string): string {
  const match = filePath.match(/src\/features\/([^\/]+)\//);
  return match ? match[1] : 'unknown';
}

// Helper to format feature name for display
function formatFeatureName(name: string): string {
  // Convert kebab-case to Title Case
  return name
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Scan and aggregate database schemas
function aggregateDatabaseSchemas(): void {
  const featuresDir = path.join(process.cwd(), 'src', 'features');
  const outputPath = path.join(process.cwd(), 'docs', 'entire_database_schema.md');
  
  const schemas: Array<{ feature: string; content: string }> = [];
  
  // Ensure docs directory exists
  const docsDir = path.join(process.cwd(), 'docs');
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }
  
  // Scan all feature directories
  if (fs.existsSync(featuresDir)) {
    const features = fs.readdirSync(featuresDir);
    
    for (const feature of features) {
      const featurePath = path.join(featuresDir, feature);
      if (fs.statSync(featurePath).isDirectory()) {
        const dbPath = path.join(featurePath, 'database.md');
        
        if (fs.existsSync(dbPath)) {
          const content = fs.readFileSync(dbPath, 'utf-8');
          
          if (!shouldSkipFile(content)) {
            schemas.push({
              feature,
              content: content.trim()
            });
            console.log(`  ✓ Added database schema for ${feature}`);
          } else {
            console.log(`  ⏭ Skipped ${feature}/database.md (contains placeholder)`);
          }
        }
      }
    }
  }
  
  // Generate aggregated document
  let output = '# Entire Database Schema\n\n';
  output += `*Generated on ${new Date().toISOString().split('T')[0]}*\n\n`;
  output += `This document aggregates all finalized database schemas from feature modules.\n\n`;
  
  if (schemas.length === 0) {
    output += '> No finalized database schemas found. Features must have their database.md files finalized (without placeholder text) to appear here.\n';
  } else {
    // Generate TOC
    output += '## Table of Contents\n\n';
    for (const schema of schemas) {
      const displayName = formatFeatureName(schema.feature);
      output += `- [${displayName}](#${schema.feature})\n`;
    }
    output += '\n---\n\n';
    
    // Add each schema
    for (const schema of schemas) {
      const displayName = formatFeatureName(schema.feature);
      output += `## ${displayName}\n\n`;
      output += `*Source: src/features/${schema.feature}/database.md*\n\n`;
      output += schema.content;
      output += '\n\n---\n\n';
    }
  }
  
  // Write the aggregated file
  fs.writeFileSync(outputPath, output);
  console.log(`\n✅ Database schemas aggregated to ${outputPath}`);
}

// Scan and aggregate stories/PRDs
function aggregateStories(): void {
  const featuresDir = path.join(process.cwd(), 'src', 'features');
  const outputPath = path.join(process.cwd(), 'docs', 'prd', 'prd.md');
  
  const stories: Array<{ feature: string; content: string }> = [];
  
  // Ensure docs/prd directory exists
  const prdDir = path.join(process.cwd(), 'docs', 'prd');
  if (!fs.existsSync(prdDir)) {
    fs.mkdirSync(prdDir, { recursive: true });
  }
  
  // Scan all feature directories
  if (fs.existsSync(featuresDir)) {
    const features = fs.readdirSync(featuresDir);
    
    for (const feature of features) {
      const featurePath = path.join(featuresDir, feature);
      if (fs.statSync(featurePath).isDirectory()) {
        const storiesPath = path.join(featurePath, 'stories.md');
        
        if (fs.existsSync(storiesPath)) {
          const content = fs.readFileSync(storiesPath, 'utf-8');
          
          if (!shouldSkipFile(content)) {
            stories.push({
              feature,
              content: content.trim()
            });
            console.log(`  ✓ Added stories for ${feature}`);
          } else {
            console.log(`  ⏭ Skipped ${feature}/stories.md (contains placeholder)`);
          }
        }
      }
    }
  }
  
  // Generate aggregated document
  let output = '# Product Requirements Document (PRD)\n\n';
  output += `*Generated on ${new Date().toISOString().split('T')[0]}*\n\n`;
  output += `This document aggregates all finalized user stories and requirements from feature modules.\n\n`;
  
  if (stories.length === 0) {
    output += '> No finalized stories found. Features must have their stories.md files finalized (without placeholder text) to appear here.\n';
  } else {
    // Generate TOC
    output += '## Table of Contents\n\n';
    for (const story of stories) {
      const displayName = formatFeatureName(story.feature);
      output += `- [${displayName}](#${story.feature})\n`;
    }
    output += '\n---\n\n';
    
    // Add each story
    for (const story of stories) {
      const displayName = formatFeatureName(story.feature);
      output += `## ${displayName}\n\n`;
      output += `*Source: src/features/${story.feature}/stories.md*\n\n`;
      output += story.content;
      output += '\n\n---\n\n';
    }
  }
  
  // Write the aggregated file
  fs.writeFileSync(outputPath, output);
  console.log(`✅ Stories/PRDs aggregated to ${outputPath}\n`);
}

// Main execution
function main(): void {
  console.log('📄 Updating Documentation Aggregators\n');
  console.log('========================================\n');
  
  console.log('📊 Processing Database Schemas:\n');
  aggregateDatabaseSchemas();
  
  console.log('\n📋 Processing User Stories:\n');
  aggregateStories();
  
  console.log('========================================\n');
  console.log('✨ Documentation aggregation complete!\n');
}

// Run the script
main();