<template>
  <div class="flex items-end gap-2 px-3 py-2.5 sm:px-10" v-bind="$attrs">
    <Textarea
      ref="textareaRef"
      v-model="content"
      type="textarea"
      class="min-h-8 w-full"
      :rows="rows"
      :placeholder="__('Type your SMS here...')"
      @focus="rows = 4"
      @blur="rows = 1"
      @keydown.enter.stop="(e) => sendTextMessage(e)"
    />
  </div>
</template>

<script setup>
import { createResource, Textarea, toast } from 'frappe-ui'
import { ref, nextTick } from 'vue'

// Must match MAX_MESSAGE_LENGTH in mmoreworks/crm_sms_tab/api.py
const MAX_LENGTH = 1000

const props = defineProps({
  doctype: { type: String, default: '' },
})

const doc = defineModel({ type: Object, default: () => ({}) })
const sms = defineModel('sms', { type: Object, default: () => ({}) })

const rows = ref(1)
const textareaRef = ref(null)
const content = ref('')
const sending = ref(false)

function show() {
  nextTick(() => textareaRef.value?.el?.focus())
}

function sendTextMessage(event) {
  // Shift+Enter keeps a new line; Enter sends
  if (event.shiftKey) return
  event.preventDefault()
  sendSMS()
}

function sendSMS() {
  const message = (content.value || '').trim()
  if (!message || sending.value) return

  if (!doc.value.mobile_no) {
    toast.error(__('Add a mobile number to this record before sending an SMS.'))
    return
  }
  if (message.length > MAX_LENGTH) {
    toast.error(__('The message is too long (limit 1000 characters).'))
    return
  }

  sending.value = true
  textareaRef.value?.el?.blur()
  content.value = ''

  createResource({
    url: 'mmoreworks.crm_sms_tab.api.send_sms',
    params: {
      reference_doctype: props.doctype,
      reference_name: doc.value.name,
      to: doc.value.mobile_no,
      message,
    },
    auto: true,
    onSuccess: () => {
      sending.value = false
      sms.value.reload()
    },
    onError: (error) => {
      sending.value = false
      // give the text back so it is not lost
      content.value = message
      toast.error(error.messages?.[0] || __('Failed to send SMS'))
    },
  })
}

defineExpose({ show })
</script>
