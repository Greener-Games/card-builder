<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import CardPreview from './CardPreview.vue'

const cards = ref<any[]>([])
const fileInput = ref<HTMLInputElement | null>(null)

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files?.length) return
  
  const file = target.files[0]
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

// Pan and Zoom logic
const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const isDragging = ref(false)
const lastMouseX = ref(0)
const lastMouseY = ref(0)

const handleWheel = (e: WheelEvent) => {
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

const handleMouseDown = (e: MouseEvent) => {
  if (e.button !== 0 && e.button !== 1 && e.button !== 2) return
  isDragging.value = true
  lastMouseX.value = e.clientX
  lastMouseY.value = e.clientY
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return
  
  const deltaX = e.clientX - lastMouseX.value
  const deltaY = e.clientY - lastMouseY.value
  
  translateX.value += deltaX
  translateY.value += deltaY
  
  lastMouseX.value = e.clientX
  lastMouseY.value = e.clientY
}

const handleMouseUp = () => {
  isDragging.value = false
}

onMounted(() => {
  window.addEventListener('mouseup', handleMouseUp)
  window.addEventListener('mousemove', handleMouseMove)
})

onUnmounted(() => {
  window.removeEventListener('mouseup', handleMouseUp)
  window.removeEventListener('mousemove', handleMouseMove)
})
</script>

<template>
  <div class="grid-container" @wheel="handleWheel" @mousedown="handleMouseDown" :class="{ 'is-dragging': isDragging }">
    <div class="toolbar" @mousedown.stop>
      <label class="upload-btn">
        Load JSON
        <input type="file" accept=".json" class="hidden-input" @change="handleFileUpload" ref="fileInput" />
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
          <div v-for="(card, idx) in cards" :key="idx" class="card-wrapper-item">
            <CardPreview :card="card" />
          </div>
        </div>
        <div v-else class="empty-state">
          <p>No cards loaded.</p>
          <p>Upload a JSON file of your deck to see them laid out here!</p>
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
</style>
