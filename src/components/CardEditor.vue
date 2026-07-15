<script setup lang="ts">
defineProps<{
  card: {
    name: string
    subName: string
    manaCost: number
    mainImage: string
    imageScale: number
    imageOffsetX: number
    imageOffsetY: number
    theme: string
    class: string
    faction: string
    ancestry: string
    abilities: string
    flavorText: string
    vibe: number
    stamina: number
    power1: string
    power2: string
    rarity: string
    copyrightText: string
    manaImage: string
  }
}>()
</script>

<template>
  <div class="card-editor">
    <h2>Edit Card</h2>
    
    <div class="form-row">
      <div class="form-group">
        <label for="name">Card Name</label>
        <input id="name" v-model="card.name" type="text" />
      </div>
      <div class="form-group">
        <label for="subName">Sub Name / Title</label>
        <input id="subName" v-model="card.subName" type="text" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="manaCost">Mana Cost</label>
        <input id="manaCost" v-model="card.manaCost" type="number" min="0" />
      </div>
    </div>

    <div class="form-group">
      <label for="mainImage">Image URL</label>
      <input id="mainImage" v-model="card.mainImage" type="text" />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Image Scale (%)</label>
        <input type="range" v-model="card.imageScale" min="50" max="250" />
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Theme Color</label>
        <select id="theme" v-model="card.theme">
          <option value="purple">Purple (Bridal Party)</option>
          <option value="red">Red (In-Laws)</option>
          <option value="blue">Blue (Groomsmen)</option>
          <option value="green">Green (Family)</option>
          <option value="gold">Gold (The Couple)</option>
          <option value="slate">Slate (Staff)</option>
          <option value="orange">Orange (Friends)</option>
          <option value="teal">Teal (Spells)</option>
          <option value="bronze">Bronze (Equipment)</option>
        </select>
      </div>

      <div class="form-group">
        <label>Pan X</label>
        <input type="range" v-model="card.imageOffsetX" min="-300" max="300" />
      </div>
      <div class="form-group">
        <label>Pan Y</label>
        <input type="range" v-model="card.imageOffsetY" min="-300" max="300" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="class">Class</label>
        <select id="class" v-model="card.class">
          <option value="Barbarian">Barbarian</option>
          <option value="Bard">Bard</option>
          <option value="Cleric">Cleric</option>
          <option value="Druid">Druid</option>
          <option value="Fighter">Fighter</option>
          <option value="Monk">Monk</option>
          <option value="Paladin">Paladin</option>
          <option value="Ranger">Ranger</option>
          <option value="Rogue">Rogue</option>
          <option value="Sorcerer">Sorcerer</option>
          <option value="Warlock">Warlock</option>
          <option value="Wizard">Wizard</option>
        </select>
      </div>
      <div class="form-group">
        <label for="faction">Faction</label>
        <select id="faction" v-model="card.faction">
          <option value="The Couple">The Couple</option>
          <option value="Bridal Party">Bridal Party</option>
          <option value="Groomsmen">Groomsmen</option>
          <option value="Family">Family</option>
          <option value="In-Laws">In-Laws</option>
          <option value="Staff">Staff</option>
          <option value="Friends">Friends</option>
        </select>
      </div>
      <div class="form-group">
        <label for="ancestry">Ancestry</label>
        <select id="ancestry" v-model="card.ancestry">
          <option value="Human">Human</option>
          <option value="Elf">Elf</option>
          <option value="Half-Elf">Half-Elf</option>
          <option value="Tiefling">Tiefling</option>
          <option value="Halfling">Halfling</option>
          <option value="Dwarf">Dwarf</option>
          <option value="Half-Orc">Half-Orc</option>
          <option value="Gnome">Gnome</option>
        </select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="power1">Power 1</label>
        <select id="power1" v-model="card.power1">
          <option value="">None</option>
          <option value="First Dance">First Dance</option>
          <option value="VIP">VIP</option>
          <option value="Taunt">Taunt</option>
          <option value="Toasty">Toasty</option>
        </select>
      </div>
      <div class="form-group">
        <label for="power2">Power 2</label>
        <select id="power2" v-model="card.power2">
          <option value="">None</option>
          <option value="First Dance">First Dance</option>
          <option value="VIP">VIP</option>
          <option value="Taunt">Taunt</option>
          <option value="Toasty">Toasty</option>
        </select>
      </div>
    </div>

    <div class="form-group">
      <label for="abilities">Abilities</label>
      <textarea id="abilities" v-model="card.abilities" rows="4"></textarea>
    </div>

    <div class="form-group">
      <label for="flavorText">Flavor Text</label>
      <input id="flavorText" v-model="card.flavorText" type="text" />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="vibe">Vibe</label>
        <input id="vibe" v-model="card.vibe" type="number" min="0" />
      </div>
      <div class="form-group">
        <label for="stamina">Stamina</label>
        <input id="stamina" v-model="card.stamina" type="number" min="0" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="rarity">Rarity</label>
        <input id="rarity" v-model="card.rarity" type="text" />
      </div>
      <div class="form-group">
        <label for="copyrightText">Copyright</label>
        <input id="copyrightText" v-model="card.copyrightText" type="text" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-editor {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

h2 {
  font-family: var(--font-heading);
  color: var(--gold-primary);
  margin-bottom: 0.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.form-row {
  display: flex;
  gap: 1rem;
}

label {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--silver-light);
}

input, textarea, select {
  background-color: #2a2a2a;
  border: 1px solid #444;
  border-radius: 4px;
  color: #fff;
  padding: 0.75rem;
  font-family: var(--font-body);
  transition: border-color 0.2s, box-shadow 0.2s;
}

input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: var(--gold-primary);
  box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.2);
}
</style>
