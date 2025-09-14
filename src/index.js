#!/usr/bin/env node

import { resolve, join } from 'path';
import { mkdir } from 'fs/promises';
import { scanDirectory, validateDirectory } from './scanner.js';
import { processMarkdownFiles } from './processor.js';
import { 
  generateOutputFilename, 
  isPathSafe, 
  createProcessingSummary,
  formatFileSize 
} from './utils.js';

/**
 * Main function to orchestrate the markdown scrunch process
 */
async function main() {
  try {
    console.log('🚀 Markdown Scruncher v1.0.0\n');
    
    // Get command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      showUsage();
      process.exit(1);
    }
    
    if (args[0] === '--help' || args[0] === '-h') {
      showHelp();
      process.exit(0);
    }
    
    if (args[0] === '--version' || args[0] === '-v') {
      console.log('Markdown Scruncher v1.0.0');
      process.exit(0);
    }
    
    const inputPath = resolve(args[0]);
    
    // Validate input path
    if (!isPathSafe(inputPath)) {
      console.error('❌ Error: Cannot process system directories for safety reasons');
      process.exit(1);
    }
    
    if (!(await validateDirectory(inputPath))) {
      console.error(`❌ Error: Directory "${inputPath}" does not exist or is not accessible`);
      process.exit(1);
    }
    
    console.log(`📂 Scanning directory: ${inputPath}`);
    console.log('   Looking for markdown files recursively...\n');
    
    // Scan for markdown files
    const startTime = Date.now();
    const markdownFiles = await scanDirectory(inputPath);
    const scanTime = Date.now() - startTime;
    
    if (markdownFiles.length === 0) {
      console.log('📭 No markdown files found in the specified directory.');
      console.log('   Make sure the directory contains .md, .markdown, or .mdown files.');
      process.exit(0);
    }
    
    console.log(`✅ Found ${markdownFiles.length} markdown files in ${scanTime}ms`);
    console.log('📝 Files discovered:');
    
    // Show discovered files (limit display for large sets)
    const displayLimit = 10;
    const filesToShow = markdownFiles.slice(0, displayLimit);
    
    for (const file of filesToShow) {
      const relativePath = file.replace(inputPath, '');
      console.log(`   • ${relativePath}`);
    }
    
    if (markdownFiles.length > displayLimit) {
      console.log(`   ... and ${markdownFiles.length - displayLimit} more files`);
    }
    
    console.log('');
    
    // Ensure data directory exists
    const dataDir = join(process.cwd(), 'data');
    await mkdir(dataDir, { recursive: true });
    
    // Generate output filename
    const outputFilename = generateOutputFilename(inputPath, markdownFiles.length);
    const outputPath = join(dataDir, outputFilename);
    
    console.log(`📦 Combining files into: ${outputFilename}`);
    console.log('   Processing and formatting content...\n');
    
    // Process and combine files
    const processingStartTime = Date.now();
    const results = await processMarkdownFiles(markdownFiles, inputPath, outputPath);
    const processingTime = Date.now() - processingStartTime;
    
    // Display results
    console.log(createProcessingSummary(results));
    console.log(`⏱️  Total processing time: ${processingTime}ms`);
    console.log(`💾 Output saved to: ${outputPath}`);
    
    // Show any skipped files
    if (results.skippedFiles > 0) {
      console.log('\n⚠️  Skipped files:');
      for (const skipped of results.skippedDetails) {
        const relativePath = skipped.path.replace(inputPath, '');
        console.log(`   • ${relativePath} - ${skipped.error}`);
      }
    }
    
    console.log('\n🎉 Markdown scrunch completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Fatal error:', error.message);
    if (process.env.DEBUG) {
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  }
}

/**
 * Shows basic usage information
 */
function showUsage() {
  console.log('Usage: markdown-scruncher <directory>');
  console.log('       npm run scrunch <directory>');
  console.log('       node src/index.js <directory>');
  console.log('');
  console.log('For more information, use: markdown-scruncher --help');
}

/**
 * Shows detailed help information
 */
function showHelp() {
  console.log(`Markdown Scruncher v1.0.0

DESCRIPTION:
  Recursively scans a directory for markdown files and combines them into a 
  single, well-organized markdown document. The output is saved to the ./data 
  folder with an auto-generated filename.

USAGE:
  markdown-scruncher <directory>
  npm run scrunch <directory>
  node src/index.js <directory>

ARGUMENTS:
  directory     Path to the directory containing markdown files to combine

OPTIONS:
  -h, --help     Show this help message
  -v, --version  Show version information

EXAMPLES:
  # Combine all markdown files in the current directory
  markdown-scruncher .

  # Combine all markdown files in a specific project
  markdown-scruncher ~/Documents/my-project

  # Combine markdown files from a documentation folder
  markdown-scruncher ./docs

OUTPUT:
  The combined file will be saved to ./data/ with a filename format:
  combined-{folder-name}-{timestamp}-{file-count}files.md

  Example: combined-my-project-20250914-143025-15files.md

FEATURES:
  • Recursively scans subdirectories
  • Preserves folder structure in the output
  • Adds table of contents
  • Includes file metadata (source path, modification date)
  • Adjusts heading levels to prevent conflicts
  • Skips common directories (node_modules, .git, etc.)
  • Provides detailed processing statistics

SUPPORTED FILE EXTENSIONS:
  .md, .markdown, .mdown, .mkd, .mkdn

For more information, visit: https://github.com/your-username/markdown-scruncher`);
}

// Handle uncaught errors gracefully
process.on('uncaughtException', (error) => {
  console.error('\n💥 Uncaught Exception:', error.message);
  if (process.env.DEBUG) {
    console.error('Stack trace:', error.stack);
  }
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('\n💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the main function
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}