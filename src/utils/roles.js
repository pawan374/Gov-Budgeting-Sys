export const ROLE_RANK = {
  CLERK: 1,
  ACCOUNT_OFFICER: 2,
  CAO: 3,
}

export const ROLE_OPTIONS = [
  { label: 'Clerk', value: 'CLERK' },
  { label: 'Account Officer', value: 'ACCOUNT_OFFICER' },
  { label: 'Chief Account Officer', value: 'CAO' },
]

export function hasMinRole(userRole, minRole) {
  return (ROLE_RANK[userRole] || 0) >= (ROLE_RANK[minRole] || 0)
}
