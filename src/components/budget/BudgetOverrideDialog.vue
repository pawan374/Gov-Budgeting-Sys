<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="min-width: 480px; max-width: 560px">
      <q-card-section>
        <div class="text-h6">Budget Override — (बजेट अतिक्रमण)</div>
        <div class="text-caption text-grey-6">Chief Account Officer authentication required</div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="q-mb-md">
          <BilingualLabel label="Reason" label-np="कारण" />
          <q-input
            v-model="reason"
            type="textarea"
            outlined
            dense
            rows="4"
            class="q-mt-xs"
            :rules="[(v) => (v && v.length >= 50) || 'Minimum 50 characters required']"
          />
          <div class="text-caption" :class="reason.length >= 50 ? 'text-positive' : 'text-grey-6'">
            {{ reason.length }} / 50 minimum
          </div>
        </div>
        <div>
          <BilingualLabel label="Password" label-np="पासवर्ड" />
          <q-input v-model="password" type="password" outlined dense class="q-mt-xs" />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat icon="close" label="Cancel" @click="onCancel" />
        <q-btn
          color="negative"
          icon="gavel"
          label="Submit Override"
          :disable="reason.length < 50 || !password"
          @click="onSubmit"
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
})

const emit = defineEmits(['update:modelValue', 'submit'])

const reason = ref('')
const password = ref('')

function onCancel() {
  emit('update:modelValue', false)
}

function onSubmit() {
  emit('submit', { reason: reason.value, password: password.value })
  reason.value = ''
  password.value = ''
  emit('update:modelValue', false)
}
</script>
