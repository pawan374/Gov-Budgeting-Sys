<template>
  <q-select
    :model-value="modelValue"
    :options="options"
    emit-value
    map-options
    outlined
    dense
    :style="{ width: width }"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #selected>
      <span v-if="selected">{{ selected.label }}</span>
    </template>
    <template #option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section>{{ scope.opt.label }}</q-item-section>
        <q-item-section v-if="showStatus" side>
          <q-chip
            dense
            size="sm"
            :color="scope.opt.status === 'ACTIVE' ? 'positive' : 'grey-5'"
            :text-color="scope.opt.status === 'ACTIVE' ? 'white' : 'grey-8'"
            :outline="scope.opt.status !== 'ACTIVE'"
          >
            {{ scope.opt.status === 'ACTIVE' ? 'Active' : 'Closed' }}
          </q-chip>
        </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

<script setup>
import { computed } from 'vue'
import { fiscalYears } from '@/mocks/fiscal-years'

const props = defineProps({
  modelValue: { type: String, default: '2081/82' },
  showStatus: { type: Boolean, default: true },
  width: { type: String, default: '160px' },
})

defineEmits(['update:modelValue'])

const options = fiscalYears

const selected = computed(() => options.find((o) => o.value === props.modelValue))
</script>
