<script setup lang="ts">
import { deckStats, activeStatTab } from '../store/deckStore'
</script>

<template>
  <div class="deck-stats-panel" @mousedown.stop>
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
</template>

<style scoped>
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

.deck-stats-panel .stat-subrow {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #ccc;
  margin-bottom: 3px;
  padding-left: 10px;
}
</style>
