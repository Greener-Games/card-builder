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
  let html = props.card.abilities

  // Auto-format any capitalized word or short phrase followed by a colon (e.g. "Arrive:", "Last Call:", "[Last Call]:")
  html = html.replace(/(^|\s+)\[?([A-Z][a-zA-Z]*(?:\s+[A-Z][a-zA-Z]*){0,1})\]?:/g, (_match, _space, p1, offset) => {
    const prefix = offset === 0 ? '' : '<br/>';
    return prefix + `<span class="named-ability">${p1}:</span>`;
  })

  // Handle any other explicit formatting tags
  html = html.replace(/\[(.*?)\]\s*(:?)/g, '<span class="keyword">[$1]$2</span>')
  html = html.replace(/\*\*(.*?)\*\*\s*(:?)/g, '<span class="named-ability">$1$2</span>')
  
  // Ensure there's always a space after a highlighted block unless it's punctuation
  html = html.replace(/<\/span>([a-zA-Z0-9])/g, '</span> $1')
  
  html = html.replace(/\n/g, '<br/>')
  // Collapse any duplicate <br/> or extra whitespace around break tags
  html = html.replace(/(?:<br\s*\/?>\s*)+/gi, '<br/>')
  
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

const rarityImagePath = computed(() => {
  if (!props.card.rarity) return ''
  const safeName = props.card.rarity.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  return `/rarity/${safeName}.png`
})

const keywordsString = computed(() => {
  const parts = [props.card.ancestry, props.card.class, props.card.faction, props.card.power1, props.card.power2].filter(p => p && String(p).trim() !== '')
  return parts.join(' \u2022 ')
})

const hasSubName = computed(() => {
  return !!(props.card.subName && props.card.subName.trim() !== '')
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

const cardWrapperRef = ref<HTMLElement | null>(null)

defineExpose({
  cardWrapperRef,
  cardRef: cardWrapperRef
})
</script>

<template>
  <div class="card-wrapper" ref="cardWrapperRef" :style="themeStyles" :class="{ 'overflow-warning': isOverflowing }">
    <div class="card-frame">

      <!-- 1. Graphic Section (Orange Box) -->
      <div class="graphic-section">
        <div class="graphic-clip">
          <img :src="card.mainImage" alt="Main Artwork" class="main-art-img" draggable="false" :style="{
            transform: `scale(${card.imageScale / 100})`,
            objectPosition: `calc(50% + ${card.imageOffsetX}px) calc(0% + ${card.imageOffsetY}px)`
          }" />
        </div>


      </div>

      <!-- Mana Gem (Blue Top Left) -->
      <div class="mana-crystal">
        <div class="stat-orb mana-orb">
          <span class="stat-number">{{ card.manaCost }}</span>
        </div>
      </div>

      <!-- 2. Name Banner (Purple Box) -->
      <div class="name-banner">
        <div class="name-banner-bg"></div>
        <div class="name-top-row">
          <div class="name-text-container" :class="{ 'no-subname': !hasSubName }">
            <h2 class="title-text">{{ card.name }}</h2>
            <p class="subtitle-text" v-if="hasSubName">{{ card.subName }}</p>
          </div>
          

          <!-- Vibe/Stamina Icons -->
          <div class="stats-container">
            <div class="stat-orb vibe-orb" v-if="card.vibe && String(card.vibe) !== '0'">
              <span class="stat-number">{{ card.vibe }}</span>
            </div>
            <div class="stat-orb stamina-orb" v-if="card.stamina && String(card.stamina) !== '0'">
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
        <div class="text-box-bg"></div>
        <div class="abilities-content">
          <p class="abilities-text" v-html="formattedAbilities"></p>
        </div>
        
        <div class="flavor-divider" v-if="card.flavorText"></div>
        <p class="flavor-text" v-if="card.flavorText">{{ card.flavorText }}</p>


      </div>

      <!-- 4. Meta Data Section (Brown Box) -->
      <div class="meta-data-section">
        <img :src="rarityImagePath" alt="Rarity" class="rarity-icon" draggable="false" v-if="rarityImagePath" />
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
  height: 586px; /* Exactly matches 744x1038 aspect ratio for perfect exports */
  box-sizing: border-box;
  padding: 16px 17px;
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
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

.main-art-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* object-position is now handled via inline style for panning */
}

/* Mana Crystal Container Position */
.mana-crystal {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 30;
  filter: drop-shadow(2px 4px 6px rgba(0,0,0,0.8));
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

.name-banner-bg {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-image: url('/name_backdrop.jpg');
  background-size: cover;
  background-position: center;
  opacity: 0.15; /* Subtle texture, no mix-blend-mode for export compatibility */
  z-index: 1; /* Below text but above gradient */
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 25%, black 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 25%, black 100%);
}

.name-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px 4px 20px;
  position: relative;
  z-index: 2;
}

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

.name-text-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  min-height: 44px;
}

.name-text-container.no-subname {
  justify-content: center;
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

/* -------------------------------------------------------------
   Clean 3D Glass Orbs (Vibrant & Perfectly Round)
------------------------------------------------------------- */
.stats-container {
  display: flex;
  gap: 6px;
}

/* Outer Frame (Thinner Silver Chrome Ring + Super Thin Black Outline) */
.stat-orb {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 2px;
  background: linear-gradient(135deg, #ffffff 0%, #e2e8f0 35%, #94a3b8 70%, #cbd5e1 100%);
  border: 1px solid rgba(0, 0, 0, 0.85);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.9);
  user-select: none;
  overflow: hidden;
}

.mana-crystal .stat-orb {
  width: 48px;
  height: 48px;
}

/* Inner Glass Ball Volume */
.stat-orb::before {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  bottom: 2px;
  border-radius: 50%;
  z-index: 1;
  box-shadow: inset 0 1.5px 2px rgba(255, 255, 255, 0.65);
}

/* Orb Typography */
.stat-orb .stat-number {
  position: relative;
  z-index: 10;
  font-family: 'Arial', sans-serif;
  font-size: 1.45rem;
  font-weight: 900;
  color: #ffffff;
  -webkit-text-stroke: 1.2px #000000;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8), 0 0 2px #000000;
  margin-top: -1px;
  line-height: 1;
}

.mana-crystal .stat-number {
  font-size: 1.65rem;
}

/* -------------------------------------------------------------
   1. BLUE MANA ORB (Top Left)
------------------------------------------------------------- */
.mana-orb {
  background: linear-gradient(135deg, #f0f9ff 0%, #cbd5e1 35%, #64748b 70%, #cbd5e1 100%);
}

.mana-orb::before {
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, #60a5fa 25%, #2563eb 60%, #1d4ed8 85%, #1e40af 100%);
}

/* -------------------------------------------------------------
   2. GOLD VIBE ORB (Bottom Right)
------------------------------------------------------------- */
.vibe-orb {
  background: linear-gradient(135deg, #fffde7 0%, #cbd5e1 35%, #64748b 70%, #cbd5e1 100%);
}

.vibe-orb::before {
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, #fff176 25%, #fbc02d 60%, #f57f17 85%, #d97706 100%);
}

/* -------------------------------------------------------------
   3. GREEN STAMINA ORB (Bottom Right)
------------------------------------------------------------- */
.stamina-orb {
  background: linear-gradient(135deg, #f0fdf4 0%, #cbd5e1 35%, #64748b 70%, #cbd5e1 100%);
}

.stamina-orb::before {
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, #81c784 25%, #388e3c 60%, #2e7d32 85%, #1b5e20 100%);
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

.text-box-bg {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-image: url('/interesting-waves-concrete-wall-surface.jpg');
  background-size: cover;
  background-position: center;
  opacity: 0.15; /* Subtle texture, no mix-blend-mode for export compatibility */
  z-index: 1; /* Below text */
  pointer-events: none;
}

.abilities-content {
  flex: 1;
  position: relative;
  z-index: 2;
}

.flavor-divider {
  height: 1px;
  background: linear-gradient(to right, transparent, rgba(0, 0, 0, 0.3), transparent);
  margin: 6px 0;
  position: relative;
  z-index: 2;
}

.flavor-text {
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.85rem;
  color: #333;
  text-align: left;
  padding-right: 15px;
  position: relative;
  z-index: 2;
}

.abilities-text {
  font-family: var(--font-body);
  font-size: 0.90rem;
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
  font-size: 0.75rem;
  color: #333;
  text-align: left;
  padding-right: 15px;
}



/* 4. Meta Data Section */
.meta-data-section {
  background: #0a0a0a;
  padding: 5px 12px 0 12px;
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
