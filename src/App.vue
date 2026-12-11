<template>
  <main class="picker">
    <h1>Secret Santa Picker</h1>

    <div class="controls">
      <label>
        <input type="checkbox" v-model="avoidMutual" />
        No swaps (if A has B, B can't have A)
      </label>
      <button @click="draw">Draw again</button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <section v-for="group in groups" :key="group">
      <h2>{{ labels[group] ?? group }}</h2>
      <ul>
        <li v-for="pair in result[group]" :key="pair.giver">
          <strong>{{ pair.giver }}</strong> has {{ pair.receiver }}
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { ref, watch } from 'vue'
import { families, groups } from './data/families.js'
import { drawAll, validate } from './lib/pairing.js'

const labels = { Jokers: 'Jokers', SecretSantas: 'Secret Santas' }
const avoidMutual = ref(false)
const result = ref({})
const error = ref('')

function draw() {
  error.value = ''
  try {
    const next = drawAll(families, groups, { avoidMutual: avoidMutual.value })
    const problems = validate(families, groups, next)
    if (problems.length) throw new Error(problems.join('; '))
    result.value = next
  } catch (e) {
    result.value = {}
    error.value = e.message
  }
}

watch(avoidMutual, draw)
draw()
</script>

<style scoped>
.picker {
  max-width: 40rem;
  margin: 0 auto;
}
.controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  margin: 1rem 0;
}
button {
  padding: 0.4rem 1rem;
  cursor: pointer;
}
.error {
  color: #c0392b;
}
section {
  margin-top: 1.5rem;
}
</style>
