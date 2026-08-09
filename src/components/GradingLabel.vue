<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  card: any
  grade?: string
}>()

const displayGrade = computed(() => props.grade || '10')

const gradeText = computed(() => {
  const g = parseFloat(displayGrade.value)
  if (isNaN(g)) return 'AUTHENTIC'
  if (g === 10) return 'GEM MINT'
  if (g >= 9.5) return 'MINT+'
  if (g >= 9) return 'MINT'
  if (g >= 8) return 'NM-MT'
  if (g >= 7) return 'NM'
  return 'EX'
})

// Generate a random-looking 8-digit certification number based on the card name
const certNumber = computed(() => {
  const str = props.card.name + (props.card.subName || '') + displayGrade.value
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash).toString().padStart(8, '0').substring(0, 8)
})

const factionMap: Record<string, string> = {
  "Bride": "#d4af37", // gold
  "Groom": "#d4af37", // gold
  "Good Boy": "#d4af37", // gold
  "Bridal Party": "#6a2a7a", // purple
  "Groomsmen": "#1e3a8a", // blue
  "Family": "#064e3b", // green
  "In-Laws": "#8b0000", // red
  "Staff": "#2f3640", // slate
  "Friends": "#ea580c" // orange
}

const themeColor = computed(() => {
  let color = factionMap[props.card.faction]
  if (!color) {
    if (props.card.class === "Moment") color = "#004d40" // teal
    else if (props.card.class === "Favour") color = "#5d4037" // bronze
    else color = "#222222" // fallback dark
  }
  return color
})

const barcodeBars = computed(() => {
  const bars = []
  let hash = parseInt(certNumber.value, 10) || 12345678
  const random = () => {
    hash = Math.sin(hash) * 10000
    return Math.abs(hash - Math.floor(hash))
  }
  for (let i = 0; i < 22; i++) {
    bars.push({
      width: random() * 2.5 + 0.5 + 'px',
      marginRight: random() * 2 + 1 + 'px'
    })
  }
  return bars
})

const cssVars = computed(() => {
  return {
    '--theme-color': themeColor.value
  }
})

</script>

<template>
  <div class="grading-label-container" ref="labelRef" :style="cssVars">
    <div class="gl-top-section">
      <!-- Angled background color match for the grade -->
      <div class="gl-color-match-bg"></div>
      
      <!-- Card Info (Left Side) -->
      <div class="gl-card-info">
        <div class="gl-set-name">E&T 2026</div>
        <div class="gl-card-name">{{ card.name }}</div>
        <div class="gl-card-subname">
          <span v-if="card.subName">{{ card.subName }}</span>
          <span v-if="card.class && card.subName"> • </span>
          <span v-if="card.class">{{ card.class }}</span>
        </div>
      </div>
      
      <!-- Grade Info (Right Side) -->
      <div class="gl-grade-area">
        <div class="gl-grade-number">{{ displayGrade }}</div>
        <div class="gl-grade-text">{{ gradeText }}</div>
      </div>
    </div>
    
    <div class="gl-bottom-section">
      <div class="gl-barcode">
        <div v-for="(bar, i) in barcodeBars" :key="i" class="bar" :style="bar"></div>
      </div>
      <div class="gl-logo-shield">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <text x="12" y="14" font-family="serif" font-size="8" fill="currentColor" text-anchor="middle" stroke="none">E&T</text>
        </svg>
      </div>
      <div class="gl-cert-number">{{ certNumber }}</div>
    </div>
  </div>
</template>

<style scoped>
.grading-label-container {
  /* 72mm x 22mm real-world print size, kept at this CSS ratio so export scales without distortion */
  width: 825px;
  height: 252px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: 'Inter', 'Roboto', sans-serif;
  box-shadow: 0 4px 15px rgba(0,0,0,0.4);
  /* Inner border simulation */
  border: 2px solid #ccc;
  background-color: #111;
  position: relative;
}

.gl-top-section {
  flex: 1;
  display: flex;
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.gl-color-match-bg {
  position: absolute;
  top: 0;
  right: -50px;
  bottom: 0;
  width: 350px;
  background-color: var(--theme-color);
  /* The diagonal cut on the left side of the colored area */
  transform: skewX(-20deg);
  transform-origin: bottom right;
  z-index: 1;
  /* Add a gradient and inner shadow for depth */
  background-image: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%);
  box-shadow: -5px 0 15px rgba(0,0,0,0.5), inset 0 0 20px rgba(0,0,0,0.3);
  border-left: 2px solid rgba(255,255,255,0.3);
}

.gl-card-info {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 10px;
}

.gl-set-name {
  font-family: var(--font-heading);
  font-size: 1.2rem;
  font-weight: 800;
  color: #d4af37; /* Gold */
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 2px;
}

.gl-card-name {
  font-family: var(--font-heading);
  font-size: 3rem;
  font-weight: 900;
  color: #fff;
  letter-spacing: 1px;
  line-height: 1.1;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
}

.gl-card-subname {
  font-family: var(--font-body);
  font-size: 1.3rem;
  font-weight: 700;
  color: #d4af37; /* Gold */
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-top: 5px;
}

.gl-grade-area {
  position: relative;
  z-index: 2;
  width: 250px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-right: 20px;
}

.gl-grade-number {
  font-family: 'Inter', sans-serif;
  font-size: 6rem;
  font-weight: 900;
  color: #fff;
  line-height: 0.9;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.3);
}

.gl-grade-text {
  font-family: 'Inter', sans-serif;
  font-size: 1.2rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: 2px;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
  margin-top: 5px;
}

.gl-bottom-section {
  height: 45px;
  background-color: #fff;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 -2px 5px rgba(0,0,0,0.1);
  z-index: 3;
}

.gl-barcode {
  display: flex;
  height: 20px;
  align-items: stretch;
  justify-self: start;
}

.bar {
  background-color: #000;
  height: 100%;
}

.gl-logo-shield {
  color: #d4af37;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gl-cert-number {
  font-family: 'Inter', sans-serif;
  font-size: 1.2rem;
  font-weight: 800;
  color: #000;
  letter-spacing: 2px;
  justify-self: end;
}
</style>
