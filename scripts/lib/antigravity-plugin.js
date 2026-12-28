'use strict';

/**
 * Antigravity Plugin Manifest Generator
 *
 * Generates valid Antigravity plugin.json declaring the ECC plugin.
 */

function buildAntigravityPluginManifest(options = {}) {
  const pkg = require('../../package.json');
  const version = options.version || pkg.version;
  return {
    name: 'ecc',
    displayName: 'ECC (Everything Antigravity)',
    description: 'ECC - The Agent Harness Operating System for Antigravity',
    version,
    author: pkg.author || { name: 'Affaan Mustafa' },
    homepage: pkg.homepage || 'https://ecc.tools',
    repository: 'https://github.com/affaan-m/ECC',
    suggestedPrompts: [
      'Plan a new feature using ECC planner and TDD workflow',
      'Review uncommitted changes for security and code quality',
      'Run verification checks and fix any build or test failures',
    ],
  };
}

module.exports = {
  buildAntigravityPluginManifest,
};
