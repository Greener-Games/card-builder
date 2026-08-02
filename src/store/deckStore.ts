import { ref, computed } from 'vue'

export const cards = ref<any[]>([])
export const gridColumns = ref(0)
export const activeStatTab = ref('factions')

export const deckStats = computed(() => {
  const stats = {
    total: cards.value.filter(c => !c.disabled).length,
    characters: 0,
    favours: 0,
    moments: 0,
    factions: {} as Record<string, number>,
    ancestries: {} as Record<string, number>,
    classes: {} as Record<string, number>
  }

  cards.value.forEach(card => {
    if (card.disabled) return;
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

export const getCardGroupKey = (card: any) => {
  if (card.class === 'Moment') return 'Moments'
  if (card.class === 'Favour') return 'Favours'
  return card.faction ? `${card.faction}` : 'Other'
}

export const displayCards = computed(() => {
  if (!cards.value.length) return []

  const groupOrder: string[] = []
  const groupMap: Record<string, any[]> = {}

  cards.value.forEach(card => {
    const key = getCardGroupKey(card)
    if (card.disabled) return;
    if (!groupMap[key]) {
      groupMap[key] = []
      groupOrder.push(key)
    }
    groupMap[key].push(card)
  })

  return groupOrder.flatMap(key => groupMap[key])
})

export const processFile = (file: File, resetViewCb?: () => void) => {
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
        if (resetViewCb) resetViewCb()
      } else {
        alert("JSON should be an array of card objects.")
      }
    } catch (err) {
      alert("Failed to parse JSON file.")
    }
  }
  reader.readAsText(file)
}

export const loadFirstData = async (resetViewCb?: () => void) => {
  try {
    const res = await fetch('/firstData.json')
    if (!res.ok) throw new Error('Failed to fetch /firstData.json')
    const data = await res.json()
    if (Array.isArray(data)) {
      cards.value = data
      if (resetViewCb) resetViewCb()
    } else {
      alert('firstData.json is not an array of card objects.')
    }
  } catch (err) {
    console.error('Failed to load firstData.json:', err)
    alert('Failed to load firstData.json.')
  }
}
