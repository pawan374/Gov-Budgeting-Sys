const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', redirect: '/budget/dashboard' },
      {
        path: 'budget/entry',
        name: 'budget-entry',
        component: () => import('@/pages/budget/BudgetEntryPage.vue'),
      },
      {
        path: 'budget/commitments',
        name: 'budget-commitments',
        component: () => import('@/pages/budget/CommitmentsPage.vue'),
      },
      {
        path: 'budget/commitments/carry-forward',
        name: 'budget-commitments-carry-forward',
        component: () => import('@/pages/budget/CarryForwardPage.vue'),
      },
      {
        path: 'budget/control',
        name: 'budget-control',
        component: () => import('@/pages/budget/BudgetControlPage.vue'),
      },
      {
        path: 'budget/voucher-demo',
        name: 'budget-voucher-demo',
        component: () => import('@/pages/budget/VoucherDemoPage.vue'),
      },
      {
        path: 'budget/rakamanantar',
        name: 'budget-rakamanantar',
        component: () => import('@/pages/budget/RakamanantarPage.vue'),
      },
      {
        path: 'budget/shrotantar',
        name: 'budget-shrotantar',
        component: () => import('@/pages/budget/ShrotantarPage.vue'),
      },
      {
        path: 'budget/shrotantar/reconciliation',
        name: 'budget-shrotantar-reconciliation',
        component: () => import('@/pages/budget/ShrotantarReconciliationPage.vue'),
      },
      {
        path: 'budget/dashboard',
        name: 'budget-dashboard',
        component: () => import('@/pages/budget/BudgetDashboardPage.vue'),
      },
      {
        path: 'budget/monthly-statement',
        name: 'budget-monthly-statement',
        component: () => import('@/pages/budget/MonthlyStatementPage.vue'),
      },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
