import fs from 'fs';
import process from 'node:process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, '../src');

// Function to update import paths in a file
function updateFileImports(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace @/components/ with relative paths
    content = content.replace(
      /from '(@\/components\/[^']+)'/g, 
      ( _match, p1 ) => `from '${p1.replace('@/components/', '../../components/')}.jsx'`
    );
    
    // Replace @/hooks/ with relative paths
    content = content.replace(
      /from '(@\/hooks\/[^']+)'/g, 
      ( _match, p1 ) => `from '${p1.replace('@/hooks/', '../../hooks/')}.js'`
    );
    
    // Replace @/lib/ with relative paths
    content = content.replace(
      /from '(@\/lib\/[^']+)'/g, 
      ( _match, p1 ) => `from '${p1.replace('@/lib/', '../../lib/')}.js'`
    );
    
    // Write the updated content back to the file
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated imports in ${path.relative(process.cwd(), filePath)}`);
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error);
  }
}

// Recursively process all JSX and JS files in the src directory
function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  
  files.forEach(file => {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      // Skip node_modules and other non-source directories
      if (!['node_modules', '.next', '.git'].includes(file)) {
        processDirectory(fullPath);
      }
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      updateFileImports(fullPath);
    }
  });
}

// Start processing from the src directory
processDirectory(srcDir);
console.log('Import path updates complete!');
