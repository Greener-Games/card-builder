<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted } from 'vue'

const props = defineProps<{
  card: {
    name: string
    subName: string
    manaCost: number
    mainImage: string
    imageScale: number
    imageOffsetX: number
    imageOffsetY: number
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

const formattedAbilities = computed(() => {
  if (!props.card.abilities) return ''
  let html = props.card.abilities.replace(/\[(.*?)\]\s*(:?)/g, '<span class="keyword">[$1]$2</span>')
  html = html.replace(/\*\*(.*?)\*\*\s*(:?)/g, '<span class="named-ability">$1$2</span>')
  html = html.replace(/\n/g, '<br/>')
  return html
})

const textBoxRef = ref<HTMLElement | null>(null)
const isOverflowing = ref(false)

const checkOverflow = () => {
  if (textBoxRef.value) {
    isOverflowing.value = textBoxRef.value.scrollHeight > textBoxRef.value.clientHeight + 2
  }
}

watch(() => props.card, () => {
  nextTick(() => {
    setTimeout(checkOverflow, 50)
  })
}, { deep: true })

onMounted(() => {
  setTimeout(checkOverflow, 300)
})

const classImagePath = computed(() => {
  if (!props.card.class) return ''
  if (props.card.class === 'Moment' || props.card.class === 'Favour') return ''
  const safeName = props.card.class.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/class_icons/${safeName}.png`
})

const factionImagePath = computed(() => {
  if (!props.card.faction) return ''
  
  if (['Bride', 'Groom', 'Good Boy'].includes(props.card.faction)) {
    return '/factions/the-couple.png'
  }
  
  const safeName = props.card.faction.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/factions/${safeName}.png`
})

const ancestryImagePath = computed(() => {
  if (!props.card.ancestry) return ''
  
  if (['Elf', 'Wood Elf', 'High Elf'].includes(props.card.ancestry)) {
    return '/races/elf.png'
  }
  
  const safeName = props.card.ancestry.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/races/${safeName}.png`
})

const power1ImagePath = computed(() => {
  if (!props.card.power1) return ''
  const safeName = props.card.power1.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/powers/${safeName}.png`
})

const power2ImagePath = computed(() => {
  if (!props.card.power2) return ''
  const safeName = props.card.power2.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/powers/${safeName}.png`
})

const rarityImagePath = computed(() => {
  if (!props.card.rarity) return ''
  const safeName = props.card.rarity.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/rarity/${safeName}.png`
})

const keywordsString = computed(() => {
  const parts = [props.card.ancestry, props.card.class, props.card.faction].filter(p => p && String(p).trim() !== '')
  return parts.join(' \u2022 ')
})

const defaultManaImage = computed(() => {
  return props.card.manaImage || '/mana_crystal_silver_1784118155349.png'
})

const defaultCopyright = computed(() => {
  return props.card.copyrightText || 'E&T wedding, 2026'
})

const themeStyles = computed(() => {
  const themes = {
    purple: {
      '--name-bg-top': 'rgba(106, 42, 122, 0)',
      '--name-bg-mid': 'rgba(106, 42, 122, 1)',
      '--name-bg-bot': 'rgba(74, 28, 93, 1)',
      '--keyword-bg': '#2a0f35'
    },
    red: {
      '--name-bg-top': 'rgba(139, 0, 0, 0)',
      '--name-bg-mid': 'rgba(139, 0, 0, 1)',
      '--name-bg-bot': 'rgba(102, 0, 0, 1)',
      '--keyword-bg': '#400000'
    },
    blue: {
      '--name-bg-top': 'rgba(30, 58, 138, 0)',
      '--name-bg-mid': 'rgba(30, 58, 138, 1)',
      '--name-bg-bot': 'rgba(30, 58, 95, 1)',
      '--keyword-bg': '#0f172a'
    },
    green: {
      '--name-bg-top': 'rgba(6, 78, 59, 0)',
      '--name-bg-mid': 'rgba(6, 78, 59, 1)',
      '--name-bg-bot': 'rgba(6, 78, 43, 1)',
      '--keyword-bg': '#022c22'
    },
    gold: {
      '--name-bg-top': 'rgba(180, 83, 9, 0)',
      '--name-bg-mid': 'rgba(180, 83, 9, 1)',
      '--name-bg-bot': 'rgba(146, 64, 14, 1)',
      '--keyword-bg': '#451a03'
    },
    slate: {
      '--card-border': '#2f3640',
      '--name-bg-top': 'rgba(47, 54, 64, 0)',
      '--name-bg-mid': 'rgba(47, 54, 64, 1)',
      '--name-bg-bot': 'rgba(25, 29, 34, 1)',
      '--keyword-bg': '#718093'
    },
    teal: {
      '--card-border': '#004d40',
      '--name-bg-top': 'rgba(0, 77, 64, 0)',
      '--name-bg-mid': 'rgba(0, 77, 64, 1)',
      '--name-bg-bot': 'rgba(0, 51, 43, 1)',
      '--keyword-bg': '#00897b'
    },
    bronze: {
      '--card-border': '#5d4037',
      '--name-bg-top': 'rgba(93, 64, 55, 0)',
      '--name-bg-mid': 'rgba(93, 64, 55, 1)',
      '--name-bg-bot': 'rgba(62, 39, 35, 1)',
      '--keyword-bg': '#8d6e63'
    },
    orange: {
      '--card-border': '#c2410c',
      '--name-bg-top': 'rgba(234, 88, 12, 0)',
      '--name-bg-mid': 'rgba(234, 88, 12, 1)',
      '--name-bg-bot': 'rgba(194, 65, 12, 1)',
      '--keyword-bg': '#7c2d12'
    }
  }

  const factionMap: Record<string, string> = {
    "Bride": "gold",
    "Groom": "gold",
    "Good Boy": "gold",
    "Bridal Party": "purple",
    "Groomsmen": "blue",
    "Family": "green",
    "In-Laws": "red",
    "Staff": "slate",
    "Friends": "orange"
  }

  let themeKey = factionMap[props.card.faction]
  if (!themeKey) {
    if (props.card.class === "Moment") themeKey = "teal"
    else if (props.card.class === "Favour") themeKey = "bronze"
    else themeKey = "purple"
  }

  return themes[themeKey as keyof typeof themes] || themes.purple
})
</script>

<template>
  <div class="card-wrapper" :style="themeStyles" :class="{ 'overflow-warning': isOverflowing }">
    <div class="card-frame">

      <!-- 1. Graphic Section (Orange Box) -->
      <div class="graphic-section">
        <div class="graphic-clip">
          <img :src="card.mainImage" alt="Main Artwork" class="main-art-img" :style="{
            transform: `scale(${card.imageScale / 100})`,
            objectPosition: `calc(50% + ${card.imageOffsetX}px) calc(0% + ${card.imageOffsetY}px)`
          }" />
        </div>

        <!-- Emblems (Yellow Circles Left) -->
        <div class="icon-stack">
          <div class="stacked-icon" title="Class" v-if="classImagePath">
            <img :src="classImagePath" alt="Class" />
          </div>
          <div class="stacked-icon" title="Faction" v-if="factionImagePath">
            <img :src="factionImagePath" alt="Faction" />
          </div>
          <div class="stacked-icon" title="Ancestry" v-if="ancestryImagePath">
            <img :src="ancestryImagePath" alt="Ancestry" />
          </div>
        </div>
      </div>

      <!-- Mana Gem (Blue Top Left) -->
      <div class="mana-crystal">
        <img :src="defaultManaImage" alt="Mana" class="mana-img" />
        <span class="mana-number">{{ card.manaCost }}</span>
      </div>

      <!-- 2. Name Banner (Purple Box) -->
      <div class="name-banner">
        <div class="name-top-row">
          <div class="name-text-container">
            <h2 class="title-text">{{ card.name }}</h2>
            <p class="subtitle-text">{{ card.subName || '\u00A0' }}</p>
          </div>
          
          <!-- Vibe/Stamina Icons -->
          <div class="stats-container">
            <div class="stat-flat vibe-stat" v-if="card.vibe && String(card.vibe) !== '0'">
              <span class="stat-number">{{ card.vibe }}</span>
            </div>
            <div class="stat-flat stamina-stat" v-if="card.stamina && String(card.stamina) !== '0'">
              <span class="stat-number">{{ card.stamina }}</span>
            </div>
          </div>
        </div>
        
        <div class="keywords-bar" v-if="keywordsString">
          <span class="keyword-text">
            {{ keywordsString }}
          </span>
        </div>
      </div>

      <!-- 3. Text Box Section (Purple Box) -->
      <div class="text-box-section" ref="textBoxRef">
        <div class="abilities-content">
          <p class="abilities-text" v-html="formattedAbilities"></p>
        </div>
        
        <div class="flavor-divider" v-if="card.flavorText"></div>
        <p class="flavor-text" v-if="card.flavorText">{{ card.flavorText }}</p>

        <!-- Power Icons (Bottom Right) -->
        <div class="powers-container" v-if="card.power1 || card.power2">
          <img :src="power1ImagePath" v-if="card.power1" class="power-icon" :alt="card.power1" />
          <img :src="power2ImagePath" v-if="card.power2" class="power-icon" :alt="card.power2" />
        </div>
      </div>

      <!-- 4. Meta Data Section (Brown Box) -->
      <div class="meta-data-section">
        <img :src="rarityImagePath" alt="Rarity" class="rarity-icon" v-if="rarityImagePath" />
        <span class="copyright-text">{{ defaultCopyright }}</span>
      </div>

    </div>
  </div>
</template>

<style scoped>
/* Card Outer Dimensions and 3D Effect */
.card-wrapper {
  position: relative;
  width: 420px;
  height: 588px; /* Exactly 2.5 : 3.5 aspect ratio (168px per inch) */
  box-sizing: border-box;
  padding: 10px;
  border-radius: 12px;
  background: #111;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 0, 0, 0.5);
  perspective: 1200px;
  transition: transform 0.3s ease;
  /* Removed overflow: hidden to allow mana crystal to poke out */
}

.card-wrapper:hover {
  transform: translateY(-10px) rotateX(2deg) rotateY(-2deg);
}

.card-wrapper.overflow-warning {
  box-shadow: 0 0 0 4px #dc2626, 0 0 20px rgba(220, 38, 38, 0.8) !important;
}
.card-wrapper.overflow-warning::after {
  content: "OVERFLOW";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-45deg);
  font-family: var(--font-heading);
  font-size: 3.5rem;
  font-weight: bold;
  color: rgba(220, 38, 38, 0.85);
  border: 6px solid rgba(220, 38, 38, 0.85);
  padding: 10px 20px;
  pointer-events: none;
  z-index: 100;
  letter-spacing: 5px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
  box-shadow: 0 0 15px rgba(0,0,0,0.5), inset 0 0 15px rgba(0,0,0,0.5);
}

/* Inner Frame (Black border from wireframe) */
.card-frame {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: #111; 
  display: flex;
  flex-direction: column;
}

/* 1. Graphic Section */
.graphic-section {
  position: relative;
  flex: 0 0 52%; /* Takes up roughly top half */
  width: 100%;
  background-color: #111;
}

.graphic-clip {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  overflow: hidden;
}

.main-art-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* object-position is now handled via inline style for panning */
}

/* Mana Crystal */
.mana-crystal {
  position: absolute;
  top: 10px;
  left: 10px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 30;
  filter: drop-shadow(2px 4px 6px rgba(0,0,0,0.8));
}

.mana-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  border-radius: 50%;
}

.mana-bg {
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 30% 30%, #87cefa, #1e90ff, #003366);
  border: 2px solid var(--gold-primary);
  border-radius: 50%;
  position: absolute;
}

.mana-number {
  font-family: 'Arial', sans-serif;
  font-size: 1.6rem;
  font-weight: 900;
  color: white;
  -webkit-text-stroke: 1px #000;
  text-shadow: 0 2px 4px rgba(0,0,0,0.8);
  z-index: 2;
  margin-top: -2px;
}

/* Left Vertical Icons Stack */
.icon-stack {
  position: absolute;
  left: 16px;
  top: 62px; /* Below mana */
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 20;
}

.stacked-icon {
  width: 36px;
  height: 36px;
  position: relative;
  z-index: 1;
  background: black;
  border-radius: 50%;
}

.stacked-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 2. Name Banner Section */
.name-banner {
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 10;
  margin-top: -30px; /* Overlap image */
  padding-top: 25px; /* Push text down */
  background: linear-gradient(to bottom, var(--name-bg-top) 0%, var(--name-bg-mid) 25%, var(--name-bg-bot) 100%);
}

.name-banner::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-image: url('/name_backdrop.jpg');
  background-size: cover;
  background-position: center;
  mix-blend-mode: multiply;
  opacity: 0.3; /* Subtle texture */
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 25%, black 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 25%, black 100%);
}

.name-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px 4px 20px;
}

.name-text-container {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.title-text {
  font-family: var(--font-heading);
  font-size: 1.6rem;
  color: var(--gold-light);
  letter-spacing: 1px;
  text-shadow: 1px 1px 2px #000;
  margin: 0;
  line-height: 1.1;
  text-transform: uppercase;
}

.subtitle-text {
  font-family: var(--font-body);
  font-size: 0.85rem;
  color: #e0e0e0;
  margin: 0;
  font-weight: 500;
}

/* Keywords Bar */
.keywords-bar {
  background: var(--keyword-bg);
  padding: 6px 0;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-style: italic;
  font-weight: 700;
  letter-spacing: 0.5px;
  position: relative;
  z-index: 5;
}

.keyword-text {
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-style: italic;
  font-weight: bold;
  color: #dfdfdf;
  letter-spacing: 0.5px;
}

/* Flat Stats in Banner */
.stats-container {
  display: flex;
  gap: 6px;
}

.stat-flat {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.vibe-stat {
  background-image: url('/vibe.png');
  background-size: cover;
  background-position: center;
}

.stamina-stat {
  background-image: url('/stamina.png');
  background-size: cover;
  background-position: center;
}

.stat-number {
  font-family: 'Arial', sans-serif;
  font-size: 1.4rem;
  font-weight: 900;
  color: white;
  -webkit-text-stroke: 1px #000;
  text-shadow: 0 2px 4px rgba(0,0,0,0.8);
  margin-top: -2px;
}

/* 3. Text Box Section */
.text-box-section {
  position: relative;
  z-index: 20;
  background-color: #e8ca7d; /* Golden yellow */
  padding: 15px 20px;
  flex: 1; /* Takes up remaining space */
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 8px;
  color: #111; /* Dark text for contrast */
  overflow: hidden;
}

.text-box-section::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-image: url('/interesting-waves-concrete-wall-surface.jpg');
  background-size: cover;
  background-position: center;
  mix-blend-mode: multiply;
  opacity: 0.3; /* Subtle texture */
  z-index: -1;
  pointer-events: none;
}

.abilities-content {
  flex: 1;
}

.abilities-text {
  font-family: var(--font-body);
  font-size: 0.95rem;
  line-height: 1.4;
  color: #111;
}

:deep(.keyword) {
  color: var(--keyword-bg); /* Use theme color so it stands out against gold */
  font-weight: bold;
}

:deep(.named-ability) {
  background: var(--keyword-bg);
  color: #fff;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: var(--font-heading);
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
  margin-right: 4px;
  display: inline-block;
  vertical-align: baseline;
  box-shadow: 0 1px 2px rgba(0,0,0,0.3);
}

.flavor-divider {
  height: 1px;
  background: linear-gradient(to right, transparent, rgba(0, 0, 0, 0.3), transparent);
  margin: 6px 0;
}

.flavor-text {
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.85rem;
  color: #333;
  text-align: left;
  padding-right: 85px; /* Leave space for up to 2 power icons */
}

/* Power Icons */
.powers-container {
  position: absolute;
  bottom: 15px;
  right: 15px;
  display: flex;
  gap: 8px;
  z-index: 10;
}

.power-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0,0,0,0.5);
  background: #111;
  object-fit: cover;
  border: none;
}

/* 4. Meta Data Section */
.meta-data-section {
  background: #0a0a0a;
  padding: 6px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #333;
}

.rarity-icon {
  height: 14px;
  width: auto;
  object-fit: contain;
}

.rarity-text, .copyright-text {
  font-family: var(--font-body);
  font-size: 0.65rem;
  color: #777;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
}
</style>
