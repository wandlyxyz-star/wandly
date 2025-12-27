#!/usr/bin/env node

/**
 * Setup Environment Script
 *
 * This script automatically selects and copies the correct .env file based on the current git branch:
 * - Branches 'main' and 'test': Use .env.production (points to production backend)
 * - Other branches (dev, prediction, feature/*): Use .env.development (points to local backend)
 *
 * The selected file is copied to .env.local which has the highest priority in Next.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Get the current git branch
function getCurrentBranch() {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim();
    return branch;
  } catch (error) {
    console.warn('⚠️  Could not determine git branch, using development config');
    return 'dev';
  }
}

// Determine which env file to use based on branch
function getEnvFile(branch) {
  const productionBranches = ['main', 'test'];

  if (productionBranches.includes(branch)) {
    return '.env.production';
  }

  return '.env.development';
}

// Main execution
function main() {
  const branch = getCurrentBranch();
  const envFile = getEnvFile(branch);
  const sourceFile = path.join(__dirname, '..', envFile);
  const targetFile = path.join(__dirname, '..', '.env.local');

  console.log('\n🔧 Setting up environment configuration...');
  console.log(`📍 Current branch: ${branch}`);
  console.log(`📄 Using config file: ${envFile}`);

  // Check if source file exists
  if (!fs.existsSync(sourceFile)) {
    console.error(`❌ Error: ${envFile} not found!`);
    process.exit(1);
  }

  // Copy the file
  try {
    fs.copyFileSync(sourceFile, targetFile);
    console.log(`✅ Environment configured successfully!`);

    // Read and display key config
    const envContent = fs.readFileSync(targetFile, 'utf-8');
    const apiEnvMatch = envContent.match(/NEXT_PUBLIC_API_ENV=(\w+)/);
    const apiUrlMatch = envContent.match(/NEXT_PUBLIC_API_URL_(?:PRODUCTION|TEST)=([^\n]+)/);

    if (apiEnvMatch) {
      console.log(`🌐 API Environment: ${apiEnvMatch[1]}`);
    }
    if (apiUrlMatch) {
      console.log(`🔗 API URL: ${apiUrlMatch[1]}`);
    }
    console.log('');
  } catch (error) {
    console.error(`❌ Error copying ${envFile} to .env.local:`, error.message);
    process.exit(1);
  }
}

main();
