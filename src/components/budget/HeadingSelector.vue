<template>
  <q-select
    :model-value="modelValue"
    :options="filteredOptions"
    option-value="id"
    option-label="label"
    emit-value
    map-options
    use-input
    input-debounce="200"
    outlined
    dense
    :readonly="readonly"
    @filter="onFilter"
    @update:model-value="onSelect"
  >
    <template #selected>
      <span v-if="selectedHeading">{{ selectedHeading.code }} — {{ selectedHeading.nameNp }}</span>
    </template>
    <template #option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section>
          <q-item-label>{{ scope.opt.code }} — {{ scope.opt.nameNp }}</q-item-label>
          <q-item-label caption>{{ scope.opt.nameEn }}</q-item-label>
        </q-item-section>
      </q-item>
    </template>
    <template v-if="label" #before>
      <BilingualLabel :label="label" :label-np="labelNp" class="q-mr-sm" />
    </template>
  </q-select>
</template>

<script setup>
import { ref, computed } from 'vue'
import { headings } from '@/mocks/coa-headings'
import BilingualLabel from './BilingualLabel.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  fiscalYear: { type: String, default: '2081/82' },
  filterAppropriated: { type: Boolean, default: false },
  label: { type: String, default: '' },
  labelNp: { type: String, default: '' },
  readonly: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'select'])

const baseOptions = computed(() => {
  let list = headings.map((h) => ({
    ...h,
    label: `${h.code} — ${h.nameNp}`,
  }))
  if (props.filterAppropriated) {
    list = list.filter((h) => h.appropriated)
  }
  return list
})

const filteredOptions = ref([...baseOptions.value])

const selectedHeading = computed(() => baseOptions.value.find((h) => h.id === props.modelValue))

function onFilter(val, update) {
  update(() => {
    if (!val) {
      filteredOptions.value = baseOptions.value
      return
    }
    const needle = val.toLowerCase()
    filteredOptions.value = baseOptions.value.filter(
      (h) =>
        h.code.includes(needle) ||
        h.nameNp.includes(needle) ||
        h.nameEn.toLowerCase().includes(needle),
    )
  })
}

function onSelect(id) {
  emit('update:modelValue', id)
  const heading = baseOptions.value.find((h) => h.id === id)
  if (heading) emit('select', heading)
}
</script>
