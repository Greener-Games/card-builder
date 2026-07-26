# Agent Instructions: TCG Builder Data Management

**CRITICAL:** When editing card data or any game statistics in this repository, you MUST ensure that both the JSON data and Markdown documentation are updated and kept perfectly in sync.

## Data Locations
- **JSON Data:** `public/firstData.json` (Used by the Vue application to render the cards).
- **Markdown Documentation (Characters):** `cards_md/02_Character_Card_Database.md` 
- **Markdown Documentation (Spells/Moments/Favours/Items):** `cards_md/03_Spells_and_Items_Database.md` 
*(and any other markdown files in the `cards_md/` directory).*

## Guidelines for Updates
1. Any time a card's name, stats, abilities, class, or faction is modified, you must apply the same change to both the `.json` and `.md` files to prevent desync.
2. The `firstData.json` file uses camelCase keys (e.g. `mainImage`, `imageScale`). Make sure formatting is correct.
3. The Markdown files use tables to document cards. Ensure proper markdown table formatting is maintained when adding or editing rows.
4. Images for the cards are stored in `public/CardImages/` and `public/MomentImages/`. When adding new cards or changing artwork, ensure the image paths in the JSON exactly match the image file names.
