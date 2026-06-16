<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="min-width: 400px; max-width: 480px">
      <q-card-section>
        <div class="text-h6">{{ title }}</div>
        <div class="text-body2 q-mt-sm">{{ message }}</div>
      </q-card-section>

      <q-card-section v-if="requirePassword" class="q-pt-none">
        <BilingualLabel label="Confirm Password" label-np="पासवर्ड पुष्टि" />
        <q-input v-model="password" type="password" outlined dense class="q-mt-xs" />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat icon="close" label="Cancel" @click="$emit('update:modelValue', false)" />
        <q-btn
          :color="confirmColor"
          :icon="confirmIcon"
          :label="confirmLabel"
          :disable="requirePassword && !password"
          @click="onConfirm"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import BilingualLabel from './BilingualLabel.vue'

defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: 'Confirm Action' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Confirm' },
  confirmColor: { type: String, default: 'negative' },
  confirmIcon: { type: String, default: 'warning' },
  requirePassword: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const password = ref('')

function onConfirm() {
  emit('confirm', password.value)
  password.value = ''
  emit('update:modelValue', false)
}
</script>
