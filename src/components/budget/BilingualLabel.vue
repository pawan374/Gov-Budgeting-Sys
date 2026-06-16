<template>
  <div class="bilingual-label">
    <div class="bilingual-label__en">{{ label }}</div>
    <div v-if="labelNp" class="bilingual-label__np">{{ labelNp }}</div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  labelNp: { type: String, default: '' },
})
</script>
