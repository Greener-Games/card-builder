import fs from 'fs';

const filePath = 'D:\\Web\\TCG_Builder\\public\\firstData.json';
const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

data.forEach(card => {
  // Identify non-character cards (Spells and Equipment)
  // They have empty vibe and stamina
  if (card.vibe === "" && card.stamina === "") {
    // We can identify Equipment by checking if abilities start with "Grants"
    if (card.abilities && card.abilities.trim().startsWith("Grants")) {
      card.theme = "slate"; // Equipment = Slate (Artifact color)
    } else {
      card.theme = "blue"; // Spells = Blue (Magic color)
    }
  }
});

fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('Done coloring Spells and Equipment!');
