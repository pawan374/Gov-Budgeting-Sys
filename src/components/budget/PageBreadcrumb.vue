<template>
  <q-breadcrumbs class="q-mb-md text-grey-7">
    <q-breadcrumbs-el icon="home" to="/budget/dashboard" />
    <q-breadcrumbs-el label="Budgeting" />
    <q-breadcrumbs-el :label="currentLabel" />
    <template v-if="currentLabelNp" #separator>
      <span />
    </template>
  </q-breadcrumbs>
  <div v-if="currentLabelNp" class="text-caption text-grey-6 q-mb-md" style="margin-top: -8px">
    {{ currentLabelNp }}
  </div>
</template>

<script setup>
defineProps({
  currentLabel: { type: String, required: true },
  currentLabelNp: { type: String, default: '' },
})
</script>
