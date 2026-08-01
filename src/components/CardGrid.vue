<script setup lang="ts">
import { ref, reactive, nextTick, onMounted, onUnmounted, computed } from 'vue'
import CardPreview from './CardPreview.vue'
import GradingLabel from './GradingLabel.vue'
import { exportSingleCard, getCardDataUrl } from '../utils/cardExporter'
import JSZip from 'jszip'
import { toPng } from 'html-to-image'

const cards = ref<any[]>([])
const gridColumns = ref(0)
const activeStatTab = ref('factions')


const deckStats = computed(() => {
  const stats = {
    total: cards.value.length,
    characters: 0,
    favours: 0,
    moments: 0,
    factions: {} as Record<string, number>,
    ancestries: {} as Record<string, number>,
    classes: {} as Record<string, number>
  }
  
  cards.value.forEach(card => {
    if (card.class === 'Favour') {
      stats.favours++
    } else if (card.class === 'Moment') {
      stats.moments++
    } else {
      stats.characters++
      if (card.faction) {
        stats.factions[card.faction] = (stats.factions[card.faction] || 0) + 1
      }
      if (card.ancestry) {
        stats.ancestries[card.ancestry] = (stats.ancestries[card.ancestry] || 0) + 1
      }
      if (card.class) {
        stats.classes[card.class] = (stats.classes[card.class] || 0) + 1
      }
    }
  })
  
  return stats
})

const getCardGroupKey = (card: any) => {
  if (card.class === 'Moment') return 'Moments'
  if (card.class === 'Favour') return 'Favours'
  return card.faction ? `${card.faction}` : 'Other'
}

const displayCards = computed(() => {
  if (!cards.value.length) return []
  
  const groupOrder: string[] = []
  const groupMap: Record<string, any[]> = {}

  cards.value.forEach(card => {
    const key = getCardGroupKey(card)
    if (!groupMap[key]) {
      groupMap[key] = []
      groupOrder.push(key)
    }
    groupMap[key].push(card)
  })

  return groupOrder.flatMap(key => groupMap[key])
})
const exportScale = ref<number | string>('bleed')
const isExportingBatch = ref(false)
const exportProgress = reactive({ current: 0, total: 0 })
const exportStageCard = ref<any>(null)
const exportStageRef = ref<any>(null)
const modalCardRef = ref<any>(null)

const isDragOver = ref(false)

const showLabelModal = ref(false)
const labelGrade = ref('10')
const gradingLabelRef = ref<any>(null)

const openLabelModal = () => {
  showLabelModal.value = true
}
const closeLabelModal = () => {
  showLabelModal.value = false
}

const exportGradingLabel = async () => {
  const el = gradingLabelRef.value?.$el || gradingLabelRef.value
  if (!el) return
  try {
    const dataUrl = await toPng(el, {
      pixelRatio: 4,
      cacheBust: true,
      style: { transform: 'none', transition: 'none' }
    })
    const link = document.createElement('a')
    link.href = dataUrl
    const safeName = selectedCard.value?.name?.replace(/[/\\?%*:|"<>]/g, '').trim() || 'card'
    link.download = `${safeName}_label.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (err) {
    console.error('Failed to export label PNG:', err)
    alert('Failed to export label PNG.')
  }
}


const exportSelectedCard = async () => {
  if (!selectedCard.value) return
  const el = modalCardRef.value?.cardWrapperRef || modalCardRef.value?.$el
  if (!el) return
  try {
    await exportSingleCard(el, selectedCard.value.name || 'card', exportScale.value)
  } catch (err) {
    console.error('Export card failed:', err)
    alert('Failed to export card PNG.')
  }
}

const handleExportAllCards = async () => {
  if (displayCards.value.length === 0) {
    alert('No cards loaded to export!')
    return
  }

  isExportingBatch.value = true
  exportProgress.current = 0
  exportProgress.total = displayCards.value.length

  const zip = new JSZip()
  const total = displayCards.value.length
  const padLength = String(total).length

  try {
    for (let i = 0; i < total; i++) {
      const card = displayCards.value[i]
      exportProgress.current = i + 1
      exportStageCard.value = card

      await nextTick()
      await new Promise((r) => setTimeout(r, 80))

      const el = exportStageRef.value?.cardWrapperRef || exportStageRef.value?.$el
      if (el) {
        const dataUrl = await getCardDataUrl(el, exportScale.value)
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '')
        const rawName = card.name || `card_${i + 1}`
        const safeName = rawName.replace(/[/\\?%*:|"<>]/g, '').trim() || `card_${i + 1}`
        const indexStr = String(i + 1).padStart(padLength, '0')
        zip.file(`${indexStr}_${safeName}.png`, base64Data, { base64: true })
      }
    }

    const content = await zip.generateAsync({ type: 'blob' })
    const zipUrl = URL.createObjectURL(content)
    const link = document.createElement('a')
    link.href = zipUrl
    link.download = `tcg_cards_${exportScale.value}x.zip`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(zipUrl)
  } catch (err) {
    console.error('Batch export failed:', err)
    alert('Failed to batch export cards.')
  } finally {
    isExportingBatch.value = false
    exportStageCard.value = null
  }
}

const processFile = (file: File) => {
  if (file.type !== "application/json" && !file.name.endsWith(".json")) {
    alert("Please select a valid JSON file.")
    return
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result as string)
      if (Array.isArray(data)) {
        cards.value = data
        // Reset view when new cards are loaded
        scale.value = 1
        translateX.value = 0
        translateY.value = 0
      } else {
        alert("JSON should be an array of card objects.")
      }
    } catch (err) {
      alert("Failed to parse JSON file.")
    }
  }
  reader.readAsText(file)
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files?.length) return
  processFile(target.files[0])
  target.value = '' // Allow re-uploading the same file
}

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false
  if (!event.dataTransfer?.files?.length) return
  processFile(event.dataTransfer.files[0])
}

// Pan and Zoom logic
const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const isDragging = ref(false)
const lastMouseX = ref(0)
const lastMouseY = ref(0)

const handleWheel = (e: WheelEvent) => {
  if (selectedCard.value) return
  e.preventDefault()
  
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const mouseX = e.clientX - rect.left
  const mouseY = e.clientY - rect.top

  const zoomFactor = 0.05
  const oldScale = scale.value
  let newScale = oldScale

  if (e.deltaY < 0) {
    newScale = Math.min(oldScale + zoomFactor, 3)
  } else {
    newScale = Math.max(oldScale - zoomFactor, 0.1)
  }

  // Calculate unscaled mouse coordinates
  const unscaledX = (mouseX - translateX.value) / oldScale
  const unscaledY = (mouseY - translateY.value) / oldScale

  // Update translation to keep the mouse point stationary
  translateX.value = mouseX - unscaledX * newScale
  translateY.value = mouseY - unscaledY * newScale
  
  scale.value = newScale
}

const selectedCard = ref<any>(null)
const isDragClick = ref(false)

const handleMouseDown = (e: MouseEvent) => {
  if (selectedCard.value) return
  if (e.button !== 0 && e.button !== 1 && e.button !== 2) return
  isDragging.value = true
  isDragClick.value = false
  lastMouseX.value = e.clientX
  lastMouseY.value = e.clientY
}

const handleMouseMove = (e: MouseEvent) => {
  if (selectedCard.value) return
  if (!isDragging.value) return
  
  const deltaX = e.clientX - lastMouseX.value
  const deltaY = e.clientY - lastMouseY.value
  
  if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
    isDragClick.value = true
  }
  
  translateX.value += deltaX
  translateY.value += deltaY
  
  lastMouseX.value = e.clientX
  lastMouseY.value = e.clientY
}

const handleMouseUp = () => {
  isDragging.value = false
}

const openCardModal = (card: any) => {
  if (!isDragClick.value) {
    selectedCard.value = card
  }
}

const closeCardModal = () => {
  selectedCard.value = null
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (!selectedCard.value) return;

  const currentIndex = displayCards.value.indexOf(selectedCard.value);
  if (currentIndex === -1) return;

  if (e.key === 'ArrowRight') {
    if (currentIndex < displayCards.value.length - 1) {
      selectedCard.value = displayCards.value[currentIndex + 1];
    }
  } else if (e.key === 'ArrowLeft') {
    if (currentIndex > 0) {
      selectedCard.value = displayCards.value[currentIndex - 1];
    }
  } else if (e.key === 'Escape') {
    closeCardModal();
  }
}

const loadFirstData = async () => {
  try {
    const res = await fetch('/firstData.json')
    if (!res.ok) throw new Error('Failed to fetch /firstData.json')
    const data = await res.json()
    if (Array.isArray(data)) {
      cards.value = data
      scale.value = 1
      translateX.value = 0
      translateY.value = 0
    } else {
      alert('firstData.json is not an array of card objects.')
    }
  } catch (err) {
    console.error('Failed to load firstData.json:', err)
    alert('Failed to load firstData.json.')
  }
}

onMounted(() => {
  window.addEventListener('mouseup', handleMouseUp)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('keydown', handleKeyDown)
  if (cards.value.length === 0) {
    loadFirstData()
  }
})

onUnmounted(() => {
  window.removeEventListener('mouseup', handleMouseUp)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<template>
  <div class="grid-container" 
       @wheel="handleWheel" 
       @mousedown="handleMouseDown" 
       @dragover.prevent="isDragOver = true"
       @dragleave.prevent="isDragOver = false"
       @drop.prevent="handleDrop"
       :class="{ 'is-dragging': isDragging, 'is-dragover': isDragOver }">
    <div class="toolbar" @mousedown.stop>
      <label class="upload-btn">
        Load JSON
        <input type="file" accept=".json" class="hidden-input" @change="handleFileUpload" />
      </label>
      <button class="quick-load-btn" @click="loadFirstData" title="Load sample deck from firstData.json">
        Quick Load (firstData.json)
      </button>
      <div class="zoom-controls">
        <button @click="scale = Math.max(scale - 0.1, 0.1)">-</button>
        <span>{{ Math.round(scale * 100) }}%</span>
        <button @click="scale = Math.min(scale + 0.1, 3)">+</button>
        <button @click="scale = 1; translateX = 0; translateY = 0">Reset</button>
      </div>

      <div class="toolbar-divider" v-if="cards.length > 0"></div>

      <select v-if="cards.length > 0" v-model="gridColumns" class="export-scale-select" title="Grid Layout">
        <option :value="0">Auto Columns</option>
        <option v-for="n in 20" :key="n" :value="n">{{ n }} Across</option>
      </select>

      <div class="export-controls" v-if="cards.length > 0">
        <select v-model="exportScale" class="export-scale-select" title="Export Resolution">
          <option :value="1">1x (420x586 - Screen)</option>
          <option :value="2">2x (840x1172 - High Res)</option>
          <option value="bleed">Print Bleed 1x (816x1110)</option>
          <option value="bleed_2">Print Bleed 2x (1632x2220)</option>
          <option value="bleed_3">Print Bleed 3x (2448x3330)</option>
          <option value="bleed_4">Print Bleed 4x (3264x4440)</option>
        </select>
        <button class="export-all-btn" @click="handleExportAllCards" :disabled="isExportingBatch">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export All Cards (ZIP)
        </button>
      </div>
    </div>

    <!-- Deck Stats Panel -->
    <div class="deck-stats-panel" v-if="cards.length > 0" @mousedown.stop>
      <div class="stats-header">Deck Stats ({{ deckStats.total }})</div>
      <div class="stat-row"><span>Characters:</span> <span>{{ deckStats.characters }}</span></div>
      <div class="stat-row"><span>Favours:</span> <span>{{ deckStats.favours }}</span></div>
      <div class="stat-row"><span>Moments:</span> <span>{{ deckStats.moments }}</span></div>
      
      <div class="stats-tabs" v-if="deckStats.characters > 0">
        <button :class="{ active: activeStatTab === 'factions' }" @click="activeStatTab = 'factions'">Factions</button>
        <button :class="{ active: activeStatTab === 'ancestries' }" @click="activeStatTab = 'ancestries'">Ancestries</button>
        <button :class="{ active: activeStatTab === 'classes' }" @click="activeStatTab = 'classes'">Classes</button>
      </div>

      <div class="stat-breakdown-container">
        <div v-if="activeStatTab === 'factions' && deckStats.characters > 0" class="stat-breakdown">
          <div v-for="(count, faction) in deckStats.factions" :key="faction" class="stat-subrow">
            <span>{{ faction || 'None' }}:</span> <span>{{ count }}</span>
          </div>
        </div>

        <div v-if="activeStatTab === 'ancestries' && deckStats.characters > 0" class="stat-breakdown">
          <div v-for="(count, ancestry) in deckStats.ancestries" :key="ancestry" class="stat-subrow">
            <span>{{ ancestry || 'None' }}:</span> <span>{{ count }}</span>
          </div>
        </div>

        <div v-if="activeStatTab === 'classes' && deckStats.characters > 0" class="stat-breakdown">
          <div v-for="(count, cls) in deckStats.classes" :key="cls" class="stat-subrow">
            <span>{{ cls || 'None' }}:</span> <span>{{ count }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="canvas-viewport">
      <div class="canvas-content" :style="{ transform: `translate(${translateX}px, ${translateY}px) scale(${scale})` }">
        <div class="cards-grid" v-if="cards.length > 0" :style="gridColumns > 0 ? { display: 'grid', gridTemplateColumns: `repeat(${gridColumns}, 420px)`, maxWidth: 'none' } : {}">
          <div v-for="(card, idx) in displayCards" :key="card.name || idx" class="card-wrapper-item" @click="openCardModal(card)">
            <CardPreview :card="card" />
          </div>
        </div>
        <div v-else class="empty-state">
          <p>No cards loaded.</p>
          <p>Upload a JSON file of your deck to see them laid out here!</p>
        </div>
      </div>
    </div>

    <!-- Modal overlay for card closer look -->
    <div class="card-modal-overlay" v-if="selectedCard" @click="closeCardModal">
      <div class="modal-content" @click.stop>
        <button class="close-modal-btn" @click="closeCardModal">&times;</button>
        <CardPreview ref="modalCardRef" :card="selectedCard" class="zoomed-card" />
        
        <div class="image-adjuster-panel">
          <button class="modal-export-btn" @click="openLabelModal" style="margin-bottom: 15px; width: 100%; justify-content: center; background: #b48608; color: black; font-weight: bold; padding: 10px;">
            Create Grading Label
          </button>
          <div class="panel-header-row">
            <h3>Background Image</h3>
            <div style="display: flex; gap: 8px; align-items: center;">
              <select v-model="exportScale" class="export-scale-select" style="padding: 4px 8px; border-radius: 4px; background: #222; color: white; border: 1px solid #555; font-size: 12px; height: 32px;">
                <option :value="1">1x (Screen)</option>
                <option :value="2">2x (High Res)</option>
                <option value="bleed">Bleed 1x</option>
                <option value="bleed_2">Bleed 2x</option>
                <option value="bleed_3">Bleed 3x</option>
                <option value="bleed_4">Bleed 4x</option>
              </select>
              <button class="modal-export-btn" @click="exportSelectedCard">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export PNG
              </button>
            </div>
          </div>
          
          <div class="control-group">
            <label><span>Scale</span> <span>{{ selectedCard.imageScale }}%</span></label>
            <input type="range" min="10" max="300" v-model.number="selectedCard.imageScale" />
          </div>
          
          <div class="control-group">
            <label><span>Offset X</span> <span>{{ selectedCard.imageOffsetX }}px</span></label>
            <input type="range" min="-300" max="300" v-model.number="selectedCard.imageOffsetX" />
          </div>
          
          <div class="control-group">
            <label><span>Offset Y</span> <span>{{ selectedCard.imageOffsetY }}px</span></label>
            <input type="range" min="-300" max="300" v-model.number="selectedCard.imageOffsetY" />
          </div>
          
          <div class="json-output">
            <p>Copy to JSON:</p>
            <textarea readonly rows="4" @focus="($event.target as HTMLTextAreaElement)?.select()">
"imageScale": {{ selectedCard.imageScale }},
"imageOffsetX": {{ selectedCard.imageOffsetX }},
"imageOffsetY": {{ selectedCard.imageOffsetY }}</textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- Grading Label Modal Overlay -->
    <div class="card-modal-overlay" v-if="showLabelModal" @click="closeLabelModal" style="z-index: 1100;">
      <div class="modal-content label-modal-content" @click.stop>
        <button class="close-modal-btn" @click="closeLabelModal">&times;</button>
        
        <GradingLabel ref="gradingLabelRef" :card="selectedCard" :grade="labelGrade" />
        
        <div class="image-adjuster-panel">
          <div class="panel-header-row">
            <h3>Grading Label</h3>
            <button class="modal-export-btn" @click="exportGradingLabel">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export PNG
            </button>
          </div>
          
          <div class="control-group">
            <label><span>Select Grade</span></label>
            <select v-model="labelGrade" style="background:#222;color:white;border:1px solid #555;padding:5px;border-radius:4px;margin-top:5px;width:100%;">
              <option value="10">10 (GEM MINT)</option>
              <option value="9.5">9.5 (MINT+)</option>
              <option value="9">9 (MINT)</option>
              <option value="8.5">8.5 (NM-MT+)</option>
              <option value="8">8 (NM-MT)</option>
              <option value="7">7 (NM)</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Hidden Offscreen Staging Container for Batch Export -->
    <div class="export-staging-container" v-if="exportStageCard">
      <CardPreview ref="exportStageRef" :card="exportStageCard" />
    </div>

    <!-- Batch Export Progress Overlay -->
    <div class="export-progress-overlay" v-if="isExportingBatch">
      <div class="progress-card-box">
        <h3>Exporting Deck to PNG...</h3>
        <p class="progress-subtitle">Rendering cards at {{ exportScale }}x resolution</p>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" :style="{ width: `${(exportProgress.current / exportProgress.total) * 100}%` }"></div>
        </div>
        <p class="progress-counter">{{ exportProgress.current }} / {{ exportProgress.total }} Cards Processed</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grid-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background-color: #1a1a1a;
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 50px 50px;
  cursor: grab;
}

.grid-container.is-dragging {
  cursor: grabbing;
}

.grid-container.is-dragover {
  border: 2px dashed var(--gold-primary);
  background-color: rgba(212, 175, 55, 0.05);
}

.toolbar {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 100;
  display: flex;
  gap: 1rem;
  background: rgba(10, 10, 10, 0.9);
  padding: 10px 20px;
  border-radius: 8px;
  border: 1px solid var(--gold-dark);
  color: white;
  align-items: center;
  cursor: default;
  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
}

.hidden-input {
  display: none;
}

.upload-btn {
  background: var(--gold-primary);
  color: #000;
  padding: 8px 16px;
  border-radius: 4px;
  font-family: var(--font-heading);
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
}

.upload-btn:hover {
  background: var(--gold-light);
  transform: translateY(-1px);
}

.upload-btn:active {
  transform: translateY(1px);
}

.quick-load-btn {
  background: #2a2a2a;
  border: 1px solid var(--gold-dark);
  color: var(--gold-light);
  padding: 8px 14px;
  border-radius: 4px;
  font-family: var(--font-heading);
  font-weight: bold;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.quick-load-btn:hover {
  background: rgba(212, 175, 55, 0.15);
  border-color: var(--gold-primary);
  transform: translateY(-1px);
}

.quick-load-btn:active {
  transform: translateY(1px);
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-body);
}

.zoom-controls span {
  min-width: 45px;
  text-align: center;
}

.zoom-controls button {
  background: #333;
  border: 1px solid #555;
  color: white;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.zoom-controls button:hover {
  background: #444;
}

.canvas-viewport {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.canvas-content {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  will-change: transform;
}

.cards-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 60px;
  padding: 100px;
  justify-content: flex-start;
  align-items: flex-start;
  width: max-content;
  max-width: 3000px; 
}

.card-wrapper-item {
  transform-origin: center;
  transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.2s;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.6);
  cursor: pointer;
}

.card-wrapper-item:hover {
  transform: translateY(-10px) scale(1.02);
  box-shadow: 0 20px 40px rgba(212, 175, 55, 0.3);
  z-index: 10;
}

.empty-state {
  position: absolute;
  top: 300px;
  left: 300px;
  color: #888;
  font-size: 1.5rem;
  font-family: var(--font-body);
  text-align: center;
  pointer-events: none;
}

/* Modal Styles */
.card-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: red;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
  cursor: default;
}

.modal-content {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoomed-card {
  transform: scale(1.4) !important;
  transform-origin: center center;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.9), 0 0 40px rgba(212, 175, 55, 0.2);
}

.zoomed-card:hover {
  transform: scale(1.4) !important; /* Prevents the CardPreview hover effect from overriding scale */
}

.close-modal-btn {
  position: absolute;
  top: -50px;
  right: -50px;
  background: none;
  border: none;
  color: #ccc;
  font-size: 3rem;
  cursor: pointer;
  z-index: 1001;
  transition: color 0.2s;
}

.close-modal-btn:hover {
  color: var(--gold-light);
}

@media (max-width: 900px) {
  .zoomed-card {
    transform: scale(1);
  }
  .close-modal-btn {
    top: -40px;
    right: 0px;
  }
}

.image-adjuster-panel {
  position: fixed;
  right: 40px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(20, 20, 20, 0.95);
  border: 1px solid var(--gold-dark);
  padding: 20px;
  border-radius: 12px;
  color: white;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.8);
  font-family: var(--font-body);
  z-index: 1002;
  width: 360px;
}

.image-adjuster-panel h3 {
  margin: 0 0 5px 0;
  font-family: var(--font-heading);
  color: var(--gold-light);
  font-size: 1.2rem;
  border-bottom: 1px solid #333;
  padding-bottom: 10px;
}

.image-adjuster-panel .control-group {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.image-adjuster-panel label {
  font-size: 0.85rem;
  margin-bottom: 5px;
  display: flex;
  justify-content: space-between;
  color: #ddd;
}

.image-adjuster-panel input[type="range"] {
  width: 100%;
  accent-color: var(--gold-primary);
  margin: 0;
}

.image-adjuster-panel .json-output {
  display: flex;
  flex-direction: column;
  border-top: 1px solid #333;
  padding-top: 15px;
  margin-top: 5px;
}

.image-adjuster-panel .json-output p {
  font-size: 0.8rem;
  margin: 0 0 8px 0;
  color: #aaa;
}

.image-adjuster-panel textarea {
  background: #111;
  color: #fff;
  border: 1px solid #333;
  padding: 8px;
  font-family: monospace;
  font-size: 0.8rem;
  border-radius: 4px;
  resize: none;
  width: 100%;
  height: 60px;
  line-height: 1.3;
  box-sizing: border-box;
}

.image-adjuster-panel textarea:focus {
  outline: 1px solid var(--gold-primary);
}

/* Toolbar Divider & Export Controls */
.toolbar-divider {
  width: 1px;
  height: 24px;
  background-color: #333;
  margin: 0 4px;
}

.export-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.export-scale-select {
  background-color: #222;
  border: 1px solid var(--gold-dark);
  color: var(--silver-light);
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-family: var(--font-body);
  outline: none;
}

.export-all-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: linear-gradient(135deg, var(--gold-primary) 0%, var(--gold-dark) 100%);
  color: #000;
  padding: 7px 14px;
  border-radius: 4px;
  font-family: var(--font-heading);
  font-weight: bold;
  font-size: 0.85rem;
  border: none;
  cursor: pointer;
  transition: transform 0.15s, filter 0.15s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.4);
}

.export-all-btn:hover {
  filter: brightness(1.15);
  transform: translateY(-1px);
}

.export-all-btn:active {
  transform: translateY(1px);
}

.export-all-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.panel-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #333;
  padding-bottom: 10px;
  margin-bottom: 5px;
}

.panel-header-row h3 {
  margin: 0 !important;
  border-bottom: none !important;
  padding-bottom: 0 !important;
}

.modal-export-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: linear-gradient(135deg, var(--gold-primary) 0%, var(--gold-dark) 100%);
  color: #000;
  font-family: var(--font-heading);
  font-weight: bold;
  font-size: 0.75rem;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: filter 0.15s;
}

.modal-export-btn:hover {
  filter: brightness(1.15);
}

/* Offscreen Staging Container */
.export-staging-container {
  position: fixed;
  left: -9999px;
  top: -9999px;
  pointer-events: none;
  opacity: 0;
  z-index: -9999;
}

/* Progress Overlay */
.export-progress-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.progress-card-box {
  background: #1e1e1e;
  border: 1px solid var(--gold-primary);
  border-radius: 12px;
  padding: 30px 40px;
  width: 380px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(0,0,0,0.8), 0 0 30px rgba(212, 175, 55, 0.2);
}

.progress-card-box h3 {
  font-family: var(--font-heading);
  color: var(--gold-light);
  margin-bottom: 6px;
  font-size: 1.3rem;
}

.progress-subtitle {
  color: #aaa;
  font-size: 0.85rem;
  margin-bottom: 20px;
}

.progress-bar-track {
  width: 100%;
  height: 12px;
  background: #111;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #333;
  margin-bottom: 12px;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--gold-dark), var(--gold-light));
  transition: width 0.15s ease;
  border-radius: 6px;
}

.progress-counter {
  font-family: var(--font-heading);
  color: var(--silver-light);
  font-size: 0.9rem;
  font-weight: bold;
}

/* Deck Stats Panel */
.deck-stats-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 100;
  background: rgba(10, 10, 10, 0.9);
  padding: 15px;
  border-radius: 8px;
  border: 1px solid var(--gold-dark);
  color: white;
  width: 280px;
  font-family: var(--font-body);
  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
  max-height: calc(100vh - 40px);
  overflow-y: hidden;
  display: flex;
  flex-direction: column;
}

.deck-stats-panel .stats-header {
  font-family: var(--font-heading);
  color: var(--gold-primary);
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 10px;
  border-bottom: 1px solid #333;
  padding-bottom: 5px;
}

.deck-stats-panel .stat-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 0.9rem;
}

.stats-tabs {
  display: flex;
  gap: 5px;
  margin-top: 15px;
  margin-bottom: 5px;
  border-bottom: 1px solid #444;
  padding-bottom: 10px;
}

.stats-tabs button {
  flex: 1;
  background: transparent;
  border: 1px solid #444;
  color: #aaa;
  cursor: pointer;
  font-family: var(--font-heading);
  font-size: 0.75rem;
  padding: 6px 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.stats-tabs button:hover {
  color: #fff;
  border-color: #666;
}

.stats-tabs button.active {
  background: rgba(212, 175, 55, 0.15);
  color: var(--gold-light);
  border-color: var(--gold-primary);
}

.stat-breakdown-container {
  overflow-y: auto;
  padding-right: 5px;
  flex-grow: 1;
}

.deck-stats-panel .stat-breakdown {
  margin-top: 10px;
  padding-top: 5px;
}

.deck-stats-panel .breakdown-title {
  display: none;
}

.deck-stats-panel .stat-subrow {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #ccc;
  margin-bottom: 3px;
  padding-left: 10px;
}
</style>
