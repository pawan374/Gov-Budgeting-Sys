<template>
  <div class="row q-col-gutter-md">
    <div v-for="card in cards" :key="card.label" class="col-12 col-sm-6 col-md-3">
      <q-card flat bordered class="gov-card--bordered q-pa-md full-height">
        <BilingualLabel :label="card.label" :label-np="card.labelNp" />
        <NprAmount :amount="card.amount" size="lg" color="primary" class="q-mt-sm block" />
        <div v-if="card.subtitle" class="text-caption q-mt-xs" :class="card.subtitleColor || 'text-grey-6'">
          {{ card.subtitle }}
        </div>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import BilingualLabel from './BilingualLabel.vue'
import NprAmount from './NprAmount.vue'

defineProps({
  cards: { type: Array, required: true },
})
</script>
