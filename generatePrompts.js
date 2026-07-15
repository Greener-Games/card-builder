import fs from 'fs';
import path from 'path';

const jsonPath = 'D:\\Web\\TCG_Builder\\public\\firstData.json';
const imagesDir = 'D:\\Web\\TCG_Builder\\public\\CardImages';
const outPath = 'D:\\Web\\TCG_Builder\\temp_prompts.md';

const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
const existingImages = new Set(fs.readdirSync(imagesDir).map(f => f.toLowerCase()));

let markdown = `# Character Image Prompts\n\nHere are the custom AI generation prompts for all the characters who do not currently have images in the \`/CardImages/\` folder. Just copy and paste these into your image generator!\n\n---\n\n`;

const characters = data.filter(c => c.class !== 'Moment' && c.class !== 'Favour');
const suffix = "Art style of Dungeons & Dragons 5e sourcebooks. Vibrant colors, smooth painterly brushstrokes, commercial fantasy art, masterpiece.";

for (const char of characters) {
  const safeName = char.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-') + 
                   (char.subName ? '-' + char.subName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-') : '');
  const imageFileName = safeName + '.jpg';

  if (!existingImages.has(imageFileName) && !existingImages.has(safeName + '.png')) {
    const fullName = `${char.name} ${char.subName}`.trim();
    const role = char.faction;
    const ancestry = char.ancestry || 'Humanoid';
    const charClass = char.class;
    let flavor = char.flavorText ? char.flavorText.replace(/"/g, '') : '';
    
    if (flavor) {
      flavor = flavor.charAt(0).toUpperCase() + flavor.slice(1);
      if (!flavor.endsWith('.')) flavor += '.';
    }

    const prompt = `A dynamic full-body action power pose for a TCG card artwork. A ${ancestry} ${charClass}. ${flavor} ${suffix}`;
    
    markdown += `### ${fullName} (${role})\n`;
    markdown += `**Prompt:** \`${prompt}\`\n\n`;
  }
}

fs.writeFileSync(outPath, markdown);
console.log('Done');
