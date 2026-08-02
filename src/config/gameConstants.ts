export const CLASSES = [
  'Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk',
  'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard', 'Moment', 'Favour'
]

export const FACTIONS = [
  'The Couple', 'Bridal Party', 'Groomsmen', 'Family',
  'In-Laws', 'Staff', 'Friends'
]

export const ANCESTRIES = [
  'Human', 'Elf', 'Half-Elf', 'Tiefling', 'Halfling',
  'Dwarf', 'Half-Orc', 'Gnome'
]

export const POWERS = [
  { value: 'First Dance', label: 'First Dance' },
  { value: 'VIP', label: 'VIP' },
  { value: 'Taunt', label: 'Taunt' },
  { value: 'Toasty', label: 'Toasty' },
  { value: 'Last Call', label: 'Last Call' },
  { value: 'Encore', label: 'Encore' }
]

export const RARITIES = [
  'Common', 'Rare', 'Epic', 'Legendary'
]

export const FACTION_MAP: Record<string, string> = {
  "Bride": "gold",
  "Groom": "gold",
  "Bridal Party": "purple",
  "Groomsmen": "blue",
  "The Couple": "gold",
  "Family": "green",
  "In-Laws": "red",
  "Staff": "slate",
  "Friends": "orange",
  "Good Boy": "gold"
}
