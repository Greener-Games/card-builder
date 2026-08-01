<script setup lang="ts">
import { reactive, ref } from 'vue'
import CardEditor from './components/CardEditor.vue'
import CardPreview from './components/CardPreview.vue'
import CardGrid from './components/CardGrid.vue'
import { exportSingleCard } from './utils/cardExporter'

const currentView = ref('editor')
const cardPreviewRef = ref<any>(null)
const isExporting = ref(false)

// Global state for the card
const cardData = reactive({
  name: 'Seraphina',
  subName: 'Of the Veil',
  manaCost: 3,
  mainImage: '/card_art_1784115050685.png',
  imageScale: 100,
  imageOffsetX: 0,
  imageOffsetY: 0,
  theme: 'purple',
  class: 'Cleric',
  faction: 'Bridal Party',
  ancestry: 'Elf',
  abilities: 'Arrive: Fully restore the Stamina of 1 allied character on the Stage. If the targeted unit belongs to the Bride or Bridal Party, that unit also gains the protective coverage until the end of turn.',
  flavorText: '"A beacon of calm amidst the whirlwind."',
  vibe: 2,
  stamina: 4,
  power1: '',
  power2: '',
  rarity: 'Legendary',
  copyrightText: 'E&T wedding, 2026',
  manaImage: '/mana_crystal_silver_1784118155349.png',
  attackImage: '/shield_icon_1784116032721.png',
  healthImage: '/heart_icon_1784116040538.png',
})

const handleSingleExport = async (scale: number | string = 'bleed') => {
  const el = cardPreviewRef.value?.cardWrapperRef || cardPreviewRef.value?.$el
  if (!el) {
    alert('Card preview element not found!')
    return
  }
  try {
    isExporting.value = true
    await exportSingleCard(el, cardData.name, scale)
  } catch (err) {
    console.error('Failed to export card PNG:', err)
    alert('Failed to export card PNG.')
  } finally {
    isExporting.value = false
  }
}
</script>

<template>
  <div class="app-container">
    <header class="top-nav">
      <h1>TCG Builder</h1>
      <div class="nav-buttons">
        <button :class="{ active: currentView === 'editor' }" @click="currentView = 'editor'">Editor</button>
        <button :class="{ active: currentView === 'grid' }" @click="currentView = 'grid'">Grid View</button>
      </div>
    </header>
    <main class="builder-layout" v-if="currentView === 'editor'">
      <section class="editor-pane">
        <CardEditor :card="cardData" @export="handleSingleExport" />
      </section>
      <section class="preview-pane">
        <CardPreview ref="cardPreviewRef" :card="cardData" />
      </section>
    </main>
    <main class="grid-layout" v-else>
      <CardGrid />
    </main>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.top-nav {
  padding: 1rem 2rem;
  background-color: var(--bg-panel);
  border-bottom: 1px solid var(--gold-dark);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-buttons {
  display: flex;
  gap: 1rem;
}

.nav-buttons button {
  background: transparent;
  border: 1px solid var(--gold-dark);
  color: var(--silver-light);
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-family: var(--font-heading);
  transition: all 0.2s;
}

.nav-buttons button:hover {
  background: rgba(212, 175, 55, 0.1);
  color: var(--gold-light);
}

.nav-buttons button.active {
  background: var(--gold-dark);
  color: #fff;
}

.top-nav h1 {
  font-family: var(--font-heading);
  color: var(--gold-primary);
  margin: 0;
  font-size: 1.5rem;
}

.builder-layout, .grid-layout {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.grid-layout {
  background-color: #222;
}

.editor-pane {
  flex: 1;
  min-width: 300px;
  max-width: 500px;
  background-color: var(--bg-panel);
  border-right: 1px solid #333;
  padding: 2rem;
  overflow-y: auto;
}

.preview-pane {
  flex: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #333;
  background-image: radial-gradient(circle at center, #555555 0%, #2a2a2a 100%);
  padding: 2rem;
  overflow-y: auto;
}

@media (max-width: 900px) {
  .builder-layout {
    flex-direction: column;
    overflow-y: auto;
  }
  .editor-pane {
    max-width: none;
    border-right: none;
    border-bottom: 1px solid #333;
    overflow-y: visible;
  }
  .preview-pane {
    overflow-y: visible;
  }
}
</style>
