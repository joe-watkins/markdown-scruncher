# Product Requirements Document: Markdown Scruncher

## Overview

Markdown Scruncher is a local macOS application that recursively scans a specified folder for markdown files and combines them into a single, well-organized markdown document. The app processes nested directories and outputs the combined file to a `/data` folder with intelligent naming conventions.

## Product Vision

Create a simple, efficient tool that allows users to consolidate scattered markdown documentation, notes, or content into a single cohesive file while preserving structure and maintaining readability.

## Core Requirements

### Functional Requirements

#### FR1: Folder Processing
- **Input**: Accept a target folder path from the user
- **Scanning**: Recursively scan the specified folder and all subdirectories
- **File Detection**: Identify all markdown files (`.md`, `.markdown`, `.mdown` extensions)
- **Processing**: Parse and combine all found markdown files into a single document

#### FR2: Content Organization
- **Hierarchical Structure**: Maintain folder hierarchy in the output document
- **File Separation**: Clearly delineate content from different source files
- **Header Management**: Add appropriate headers based on folder structure and file names
- **Metadata Inclusion**: Include source file paths and modification dates

#### FR3: Output Management
- **Output Location**: Save combined files to a `/data` folder in the project directory
- **Naming Convention**: Generate meaningful output filenames based on:
  - Source folder name
  - Timestamp of processing
  - Total file count processed
- **File Format**: Output as a single `.md` file

#### FR4: File System Integration
- **Local Processing**: Operate entirely on the local file system
- **Cross-Platform Paths**: Handle macOS file paths and directory structures
- **Permission Handling**: Gracefully handle files that cannot be read
- **Large File Support**: Efficiently process folders with many markdown files

### Technical Requirements

#### TR1: Technology Stack
- **Runtime**: Node.js (v18+ recommended)
- **Core Dependencies**:
  - `fs/promises` for async file operations
  - `path` for cross-platform path handling
  - Minimal external dependencies for efficiency

#### TR2: Performance
- **Async Processing**: Use asynchronous file operations to prevent blocking
- **Memory Efficiency**: Stream large files rather than loading entirely into memory
- **Progress Indication**: Provide console output showing processing progress

#### TR3: Error Handling
- **Graceful Failures**: Continue processing if individual files fail to read
- **Error Reporting**: Log skipped files and reasons
- **Validation**: Verify input folder exists before processing

### User Experience Requirements

#### UX1: Command Line Interface
- **Simple Invocation**: Single command to process a folder
- **Parameter Support**: Accept folder path as argument
- **Help Documentation**: Clear usage instructions and examples
- **Progress Feedback**: Real-time feedback during processing

#### UX2: Output Quality
- **Readable Format**: Well-formatted markdown with clear section breaks
- **Table of Contents**: Optional TOC generation for large documents
- **Source Attribution**: Clear indication of which content came from which file
- **Consistent Formatting**: Standardized header levels and spacing

## User Stories

### Primary User Stories

**US1**: As a documentation maintainer, I want to combine scattered README files across multiple project folders into a single comprehensive document.

**US2**: As a content creator, I want to merge all my markdown notes from various subdirectories into one master file for easier review and editing.

**US3**: As a project manager, I want to create a consolidated project documentation file from all markdown files in our project structure.

**US4**: As a researcher, I want to compile all my markdown research notes from different topics/folders into a single reference document.

### Secondary User Stories

**US5**: As a user, I want the output file to have a descriptive name so I can easily identify what content it contains and when it was generated.

**US6**: As a user, I want to see progress information while the tool is running so I know it's working and how much content is being processed.

## Technical Specifications

### File Structure
```
markdown-scruncher/
├── src/
│   ├── index.js          # Main entry point
│   ├── scanner.js        # Directory scanning logic
│   ├── processor.js      # Markdown processing and combining
│   └── utils.js          # Utility functions
├── data/                 # Output directory
├── package.json
├── README.md
└── prd.md               # This document
```

### Output Format Example
```markdown
# Combined Markdown Document
Generated on: 2025-09-14 14:30:25
Source: /Users/username/my-notes
Files processed: 15
Folders scanned: 8

## Table of Contents
- [Project Documentation](#project-documentation)
  - [README.md](#readmemd)
  - [Setup Guide](#setup-guide)
- [Meeting Notes](#meeting-notes)
  - [2025-09-01.md](#2025-09-01md)

---

## Project Documentation
### README.md
*Source: /project-root/README.md*
*Modified: 2025-09-14 10:15:22*

[Original file content here...]

---

### Setup Guide
*Source: /project-root/docs/setup.md*
*Modified: 2025-09-13 16:45:11*

[Original file content here...]
```

### Output Naming Convention
Format: `combined-{folder-name}-{timestamp}-{file-count}files.md`

Examples:
- `combined-my-project-20250914-143025-15files.md`
- `combined-documentation-20250914-143025-32files.md`

## Success Criteria

### Performance Metrics
- **Processing Speed**: Handle 100+ markdown files in under 10 seconds
- **Memory Usage**: Maintain reasonable memory footprint regardless of input size
- **File Size Limits**: Successfully process individual files up to 10MB

### Quality Metrics
- **Accuracy**: 100% of readable markdown files included in output
- **Formatting**: Output maintains valid markdown syntax
- **Organization**: Clear separation and attribution of source content

### Usability Metrics
- **Installation**: One-command setup (`npm install`)
- **Usage**: Single command execution with folder path
- **Documentation**: Clear README with examples and troubleshooting

## Implementation Phases

### Phase 1: Core Functionality (MVP)
- Basic folder scanning and markdown file detection
- Simple file combining with basic headers
- Output to `/data` folder with timestamp naming

### Phase 2: Enhanced Features
- Improved output formatting and organization
- Table of contents generation
- Progress indicators and better error handling

### Phase 3: Advanced Features
- Configuration file support for custom formatting
- File filtering options (ignore patterns)
- Multiple output format options

## Risk Considerations

### Technical Risks
- **Large Directory Structures**: May encounter performance issues with very large folder trees
- **File Permissions**: Some files may be unreadable due to permissions
- **Memory Constraints**: Very large markdown files could cause memory issues

### Mitigation Strategies
- Implement streaming for large files
- Add configurable limits and safety checks
- Provide clear error messages for permission issues
- Include optional depth limits for recursion

## Dependencies

### Core Dependencies
- Node.js (v18+)
- Built-in `fs`, `path`, `util` modules

### Development Dependencies
- ESLint for code quality
- Jest for testing (if testing framework added)

## Future Enhancements

- **GUI Interface**: Optional Electron-based desktop app
- **Custom Templates**: User-defined output formatting templates
- **Filter Options**: Include/exclude patterns for files and folders
- **Export Formats**: Additional output formats (PDF, HTML)
- **Incremental Updates**: Only process changed files on subsequent runs
- **Configuration Management**: JSON config file for user preferences

---

*Document Version: 1.0*  
*Last Updated: September 14, 2025*  
*Author: Development Team*
