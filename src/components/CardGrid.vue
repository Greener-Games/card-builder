<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import CardPreview from './CardPreview.vue'

const cards = ref<any[]>([])

const isDragOver = ref(false)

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

  const currentIndex = cards.value.indexOf(selectedCard.value);
  if (currentIndex === -1) return;

  if (e.key === 'ArrowRight') {
    if (currentIndex < cards.value.length - 1) {
      selectedCard.value = cards.value[currentIndex + 1];
    }
  } else if (e.key === 'ArrowLeft') {
    if (currentIndex > 0) {
      selectedCard.value = cards.value[currentIndex - 1];
    }
  } else if (e.key === 'Escape') {
    closeCardModal();
  }
}

onMounted(() => {
  window.addEventListener('mouseup', handleMouseUp)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('keydown', handleKeyDown)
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
      <div class="zoom-controls">
        <button @click="scale = Math.max(scale - 0.1, 0.1)">-</button>
        <span>{{ Math.round(scale * 100) }}%</span>
        <button @click="scale = Math.min(scale + 0.1, 3)">+</button>
        <button @click="scale = 1; translateX = 0; translateY = 0">Reset</button>
      </div>
    </div>

    <div class="canvas-viewport">
      <div class="canvas-content" :style="{ transform: `translate(${translateX}px, ${translateY}px) scale(${scale})` }">
        <div class="cards-grid" v-if="cards.length > 0">
          <div v-for="(card, idx) in cards" :key="idx" class="card-wrapper-item" @click="openCardModal(card)">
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
        <CardPreview :card="selectedCard" class="zoomed-card" />
        
        <div class="image-adjuster-panel">
          <h3>Background Image</h3>
          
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
            <textarea readonly rows="4" @focus="$event.target.select()">
"imageScale": {{ selectedCard.imageScale }},
"imageOffsetX": {{ selectedCard.imageOffsetX }},
"imageOffsetY": {{ selectedCard.imageOffsetY }}</textarea>
          </div>
        </div>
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
  background: rgba(0, 0, 0, 0.85);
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
  width: 260px;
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
</style>
