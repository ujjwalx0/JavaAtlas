const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const scratchDir = 'C:\\Users\\sw\\.gemini\\antigravity\\scratch';

const files = fs.readdirSync(scratchDir).filter(f => f.endsWith('-refactored.md'));

console.log(`Found ${files.length} refactored chapters.`);

for (const file of files) {
  const chapterId = file.replace('-refactored.md', '');
  const filePath = path.join(scratchDir, file);
  
  console.log(`Pushing ${chapterId} to DB...`);
  try {
    execSync(`node push_to_db.cjs ${chapterId} "${filePath}"`, { stdio: 'inherit' });
    console.log(`✅ Success for ${chapterId}`);
    // Optional: Delete the file after successful push
    // fs.unlinkSync(filePath);
  } catch (err) {
    console.error(`❌ Failed for ${chapterId}`);
  }
}
console.log('All available chapters pushed!');
