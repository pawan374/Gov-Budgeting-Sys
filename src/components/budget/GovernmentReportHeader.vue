<template>
  <div class="report-header text-center q-mb-lg">
    <div class="text-h6 text-weight-medium">{{ office.nameNp }}</div>
    <div class="text-subtitle2">{{ office.nameEn }}</div>
    <div class="text-caption text-grey-7 q-mt-xs">{{ office.ministryNp }} · {{ office.ministryEn }}</div>
    <div class="text-caption text-grey-6">{{ office.operatingOfficeNp }}</div>
    <div class="text-caption text-grey-6 q-mt-xs">{{ office.koLeNiKa }}</div>
    <div class="q-mt-md text-h6">{{ title }}</div>
    <div v-if="titleNp" class="text-subtitle2 text-grey-7">{{ titleNp }}</div>
    <div class="row justify-center q-gutter-lg q-mt-sm text-caption">
      <span v-if="formNo">Form: {{ formNo }}</span>
      <span v-if="fiscalYear">Fiscal Year: {{ fiscalYear }}</span>
      <span v-if="month">Month: {{ month }}</span>
    </div>
    <q-separator class="q-mt-md" />
  </div>
</template>

<script setup>
import { office } from '@/mocks/office'

defineProps({
  title: { type: String, required: true },
  titleNp: { type: String, default: '' },
  formNo: { type: String, default: '' },
  fiscalYear: { type: String, default: '2081/82' },
  month: { type: String, default: '' },
})
</script>
