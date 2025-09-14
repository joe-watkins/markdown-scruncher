# Markdown Scruncher

A powerful local macOS application that recursively scans directories for markdown files and combines them into a single, well-organized document. Perfect for consolidating documentation, notes, or any scattered markdown content.

## Features

🔍 **Recursive Scanning** - Automatically finds markdown files in subdirectories  
📁 **Smart Organization** - Preserves folder structure in the output  
📋 **Table of Contents** - Auto-generates navigation for large documents  
📊 **File Metadata** - Includes source paths and modification dates  
🎯 **Heading Management** - Adjusts heading levels to prevent conflicts  
⚡ **High Performance** - Efficient processing using Node.js streams  
🛡️ **Safety First** - Prevents processing of system directories  
📈 **Progress Tracking** - Real-time feedback during processing  

## Installation

1. **Clone or download this repository**
   ```bash
   git clone <repository-url>
   cd markdown-scruncher
   ```

2. **Install dependencies** (if any are added in the future)
   ```bash
   npm install
   ```

3. **Make the script executable** (optional)
   ```bash
   chmod +x src/index.js
   ```

## Usage

### Basic Usage

```bash
# Using npm script (recommended)
npm run scrunch /path/to/your/markdown/folder

# Using node directly
node src/index.js /path/to/your/markdown/folder

# If made executable
./src/index.js /path/to/your/markdown/folder
```

### Examples

```bash
# Combine all markdown files in the current directory
npm run scrunch .

# Process a specific project folder
npm run scrunch ~/Documents/my-project

# Combine documentation files
npm run scrunch ./docs

# Process a complex project structure
npm run scrunch ~/Sites/my-website
```

### Command Options

```bash
# Show help
npm run scrunch -- --help

# Show version
npm run scrunch -- --version
```

## Output

### File Location
All combined files are saved to the `./data/` directory with auto-generated filenames.

### Filename Format
```
combined-{folder-name}-{timestamp}-{file-count}files.md
```

**Examples:**
- `combined-my-project-20250914-143025-15files.md`
- `combined-documentation-20250914-143025-32files.md`

### Output Structure

The generated file includes:

1. **Document Header** - Metadata about the processing
2. **Table of Contents** - Navigation organized by folder structure
3. **File Contents** - Each file with source attribution and timestamps
4. **Section Separators** - Clear delineation between files

**Sample Output:**
```markdown
# Combined Markdown Document

**Generated on:** 09/14/2025, 14:30:25  
**Source Directory:** `/Users/username/my-project`  
**Files Processed:** 15  
**Total Folders Scanned:** 8

---

## Table of Contents

- **docs/**
  - [README.md](#readmemd)
  - [setup.md](#setupmd)
- **guides/**
  - [getting-started.md](#getting-startedmd)
- [CHANGELOG.md](#changelogmd)

---

## README.md {#readmemd}

*Source:* `README.md`  
*Modified:* 09/14/2025, 10:15:22

[Original file content here...]

---
```

## Supported File Types

The application processes files with the following extensions:
- `.md`
- `.markdown` 
- `.mdown`
- `.mkd`
- `.mkdn`

## Smart Directory Handling

### Included
- All subdirectories and their markdown files
- Hidden directories (except those explicitly excluded)
- Nested folder structures of any depth

### Automatically Excluded
- `node_modules/`
- `.git/`
- `.DS_Store`
- `dist/`
- `build/`
- `.next/`
- `.vscode/`

### Safety Features
- System directories are blocked for security
- Unreadable files are gracefully skipped
- Processing continues even if individual files fail

## Processing Statistics

After completion, you'll see detailed statistics:

```
📄 Processing Summary:
   • Successfully processed: 15 files
   • Skipped: 2 files
   • Total content: 245.7 KB
   • Success rate: 88%

⏱️  Total processing time: 157ms
💾 Output saved to: ./data/combined-my-project-20250914-143025-15files.md
```

## Requirements

- **Node.js** v18.0.0 or higher
- **macOS** (primarily tested, but should work on other Unix-like systems)
- **File system access** to the target directory

## Error Handling

The application handles various error conditions gracefully:

### Common Issues
- **Directory not found** - Clear error message with suggested solutions
- **Permission denied** - Files are skipped with detailed reporting
- **Large files** - Efficient streaming prevents memory issues
- **Corrupted files** - Individual file failures don't stop processing

### Debug Mode
For troubleshooting, run with debug information:
```bash
DEBUG=true npm run scrunch /path/to/folder
```

## Project Structure

```
markdown-scruncher/
├── src/
│   ├── index.js          # Main CLI entry point
│   ├── scanner.js        # Directory scanning and file discovery
│   ├── processor.js      # Markdown processing and combining
│   └── utils.js          # Utility functions and helpers
├── data/                 # Output directory for combined files
├── package.json          # Project configuration
├── prd.md               # Product Requirements Document
└── README.md            # This file
```

## Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with various folder structures
5. Submit a pull request

### Testing
Test the application with different scenarios:
```bash
# Test with current directory
npm run scrunch .

# Test with nested structure
mkdir -p test/{docs,guides,api}
echo "# Test" > test/README.md
echo "# Guide" > test/guides/guide.md
npm run scrunch test
```

## Troubleshooting

### No files found
- Verify the directory contains `.md` files
- Check file permissions
- Ensure you're not pointing to excluded directories

### Large processing times
- Consider the number of files being processed
- Check for very large individual markdown files
- Monitor system resources

### Permission errors
- Ensure read access to the target directory
- Run with appropriate user permissions
- Check for protected system directories

## License

MIT License - feel free to use and modify as needed.

## Changelog

### v1.0.0 (2025-09-14)
- Initial release
- Recursive directory scanning
- Markdown file combination
- Table of contents generation
- Smart heading level adjustment
- Progress tracking and statistics
- Comprehensive error handling

---

**Made with ❤️ for developers who love organized documentation**