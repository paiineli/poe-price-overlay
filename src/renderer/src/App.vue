<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Phase 1: the overlay only shows the raw item text. Parsing and prices come in the next phases.
const itemText = ref<string | null>(null)
const error = ref<string | null>(null)

window.overlay.onItemCopied(({ text }) => {
  itemText.value = text
  error.value = null
})

window.overlay.onItemFailed(({ reason }) => {
  itemText.value = null
  error.value = reason
})

function close(): void {
  window.overlay.hide()
}

function closeOnEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') close()
}

onMounted(() => window.addEventListener('keydown', closeOnEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape))
</script>

<template>
  <main class="panel">
    <header class="panel-header">
      <span class="brand">poe price<span class="brand-dot">.</span></span>
      <button type="button" class="close-button" aria-label="Close" @click="close">Esc</button>
    </header>

    <section class="panel-body">
      <p v-if="error" class="error-message">{{ error }}</p>
      <pre v-else-if="itemText" class="item-text">{{ itemText }}</pre>
      <p v-else class="empty">Hover an item in game and press Ctrl+D.</p>
    </section>
  </main>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  background: var(--bg);
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  /* Lets the window be dragged by its header. */
  -webkit-app-region: drag;
}

.brand {
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.brand-dot {
  color: var(--accent);
}

.close-button {
  -webkit-app-region: no-drag;
  padding: 4px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--text-muted);
  font-size: 0.75rem;
  transition: color var(--transition), border-color var(--transition);
}

.close-button:hover {
  color: var(--text);
  border-color: var(--border-strong);
}

.panel-body {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.item-text {
  margin: 0;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  white-space: pre-wrap;
  user-select: text;
}

.empty {
  margin: 0;
  color: var(--text-muted);
}

.error-message {
  margin: 0;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--danger-soft);
  color: var(--danger);
}
</style>
