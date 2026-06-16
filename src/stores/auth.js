import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ROLE_OPTIONS } from '@/utils/roles'

export const useAuthStore = defineStore('auth', () => {
  const role = ref('ACCOUNT_OFFICER')
  const user = ref({
    name: 'राम बहादुर थापा',
    nameEn: 'Ram Bahadur Thapa',
    designation: 'लेखा अधिकृत',
    designationEn: 'Account Officer',
  })

  const roleOptions = ROLE_OPTIONS

  const isCAO = computed(() => role.value === 'CAO')

  function setRole(newRole) {
    role.value = newRole
    if (newRole === 'CAO') {
      user.value.designation = 'प्रमुख लेखा अधिकृत'
      user.value.designationEn = 'Chief Account Officer'
    } else if (newRole === 'ACCOUNT_OFFICER') {
      user.value.designation = 'लेखा अधिकृत'
      user.value.designationEn = 'Account Officer'
    } else {
      user.value.designation = 'लेखा सहायक'
      user.value.designationEn = 'Accounts Clerk'
    }
  }

  return { role, user, roleOptions, isCAO, setRole }
})
