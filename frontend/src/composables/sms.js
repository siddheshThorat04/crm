// mmoreworks:sms-tab
import { createResource } from 'frappe-ui'
import { ref } from 'vue'

// True only for internal staff on a site where SMS Settings has a gateway.
export const smsEnabled = ref(false)

createResource({
  url: 'mmoreworks.crm_sms_tab.api.is_sms_enabled',
  cache: 'MmoreWorks CRM SMS Enabled',
  auto: true,
  onSuccess: (data) => {
    smsEnabled.value = Boolean(data)
  },
})
