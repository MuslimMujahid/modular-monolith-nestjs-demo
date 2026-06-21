#!/usr/bin/env node

/**
 * Lightweight module-boundary check inspired by Java ArchUnit.
 *
 * In this modular monolith, every bounded context lives under
 * apps/api/src/modules/contextName/client and apps/api/src/modules/contextName/impl.
 * The architecture rule is:
 *
 *   Implementation modules may only be imported by the aggregator root
 *   (apps/api/src/app.module.ts). All other source files — including files
 *   inside an implementation module — must depend on other contexts through
 *   their client folders only.
 *
 * This script validates that no file under modules slash context slash client
 * imports an impl alias and that no file under modules slash context slash impl
 * imports another context's impl alias. It also verifies that app.module.ts
 * wires every implementation module.
 *
 * For production codebases consider dependency-cruiser or Nx module-boundary
 * rules, which can express richer constraints.
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'apps', 'api', 'src');
const modulesDir = path.join(srcDir, 'modules');
const appModulePath = path.join(srcDir, 'app.module.ts');

// Aliases used in tsconfig paths for implementation modules.
const implAliasPattern = /@(?:customer|product|payment|notification|order)\/impl/;
const allImplAliases = [
  '@customer/impl',
  '@product/impl',
  '@payment/impl',
  '@notification/impl',
  '@order/impl',
];

function findFiles(dir, pattern) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findFiles(fullPath, pattern));
    } else if (entry.isFile() && pattern.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractImports(source) {
  const imports = [];
  const regex = /from\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = regex.exec(source)) !== null) {
    imports.push(match[1]);
  }
  return imports;
}

let failed = false;

// Rule 1: client folders must not import any impl alias.
if (fs.existsSync(modulesDir)) {
  for (const contextDir of fs.readdirSync(modulesDir)) {
    const clientDir = path.join(modulesDir, contextDir, 'client');
    for (const file of findFiles(clientDir, /\.ts$/)) {
      const source = fs.readFileSync(file, 'utf8');
      const imports = extractImports(source);
      const forbidden = imports.filter((imp) => implAliasPattern.test(imp));
      if (forbidden.length > 0) {
        failed = true;
        console.error(
          `Boundary violation in ${path.relative(rootDir, file)}: client folder imports impl alias(s) ${forbidden.join(', ')}`,
        );
      }
    }
  }
}

// Rule 2: impl folders must not import another context's impl alias.
if (fs.existsSync(modulesDir)) {
  for (const contextDir of fs.readdirSync(modulesDir)) {
    const implDir = path.join(modulesDir, contextDir, 'impl');
    const ownImplAlias = `@${contextDir}/impl`;
    for (const file of findFiles(implDir, /\.ts$/)) {
      const source = fs.readFileSync(file, 'utf8');
      const imports = extractImports(source);
      const forbidden = imports.filter(
        (imp) => implAliasPattern.test(imp) && imp !== ownImplAlias,
      );
      if (forbidden.length > 0) {
        failed = true;
        console.error(
          `Boundary violation in ${path.relative(rootDir, file)}: imports other impl alias(s) ${forbidden.join(', ')}`,
        );
      }
    }
  }
}

// Rule 3: the aggregator app must import every impl module.
if (fs.existsSync(appModulePath)) {
  const appSource = fs.readFileSync(appModulePath, 'utf8');
  const missing = allImplAliases.filter((alias) => !appSource.includes(alias));
  if (missing.length > 0) {
    failed = true;
    console.error(
      `apps/api/src/app.module.ts does not import implementation aliases: ${missing.join(', ')}`,
    );
  } else {
    console.log(`apps/api/src/app.module.ts imports all implementation aliases.`);
  }
}

if (failed) {
  console.error('\nModule boundary check failed.');
  process.exit(1);
}

console.log('Module boundary check passed.');
