<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="app-header text-white no-print" elevated>
      <q-toolbar class="q-px-md">
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          class="lt-md"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title class="app-header__title">
          <span class="app-header__title-np">{{ office.nameNp }}</span>
          <span class="app-header__title-en">{{ office.systemNameEn }}</span>
        </q-toolbar-title>
        <q-select
          v-model="authStore.role"
          :options="authStore.roleOptions"
          emit-value
          map-options
          dense
          outlined
          dark
          color="white"
          label="Demo Role"
          class="app-header__role-select gt-xs"
          @update:model-value="authStore.setRole"
        />
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      :width="280"
      class="app-drawer no-print"
      :breakpoint="1024"
    >
      <div class="app-drawer__inner column fit">
        <!-- Brand block -->
        <div class="app-drawer__brand">
          <div class="app-drawer__brand-icon">
            <q-icon name="landmark" size="22px" color="white" />
          </div>
          <div class="app-drawer__brand-text">
            <div class="app-drawer__brand-np">{{ office.nameNp }}</div>
            <div class="app-drawer__brand-en">{{ office.systemNameNp }}</div>
            <div class="app-drawer__brand-sub">{{ office.systemNameEn }}</div>
          </div>
        </div>

        <div class="app-drawer__meta row items-center q-gutter-xs">
          <q-chip dense size="sm" color="positive" text-color="white" icon="event">
            FY 2081/82
          </q-chip>
          <q-chip dense size="sm" outline color="primary" text-color="primary">
            {{ office.moduleNameNp }}
          </q-chip>
        </div>

        <q-scroll-area class="col app-drawer__nav-area">
          <nav class="app-drawer__nav" aria-label="Budgeting navigation">
            <div class="app-drawer__section">
              <div class="app-drawer__section-label">
                <span class="app-drawer__section-en">BUDGETING</span>
                <span class="app-drawer__section-np">विनियोजन</span>
              </div>

              <q-list padding class="app-drawer__list">
                <q-item
                  v-for="item in budgetNav"
                  :key="item.route"
                  v-ripple
                  clickable
                  :to="item.route"
                  class="app-nav-item"
                  active-class="app-nav-item--active"
                >
                  <q-item-section avatar class="app-nav-item__avatar">
                    <div class="app-nav-item__icon-wrap">
                      <q-icon :name="item.icon" size="18px" />
                    </div>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="app-nav-item__label">{{ item.label }}</q-item-label>
                    <q-item-label caption class="app-nav-item__caption">{{ item.labelNp }}</q-item-label>
                  </q-item-section>
                  <q-item-section v-if="item.badge" side>
                    <q-badge :color="item.badgeColor || 'warning'" :label="item.badge" rounded />
                  </q-item-section>
                </q-item>
              </q-list>
            </div>

            <div class="app-drawer__section app-drawer__section--secondary">
              <div class="app-drawer__section-label app-drawer__section-label--muted">
                <span class="app-drawer__section-en">INTEGRATION</span>
                <span class="app-drawer__section-np">एकीकरण</span>
              </div>

              <q-list padding class="app-drawer__list">
                <q-item
                  v-ripple
                  clickable
                  :to="{ name: 'budget-voucher-demo' }"
                  class="app-nav-item app-nav-item--compact"
                  active-class="app-nav-item--active"
                >
                  <q-item-section avatar class="app-nav-item__avatar">
                    <div class="app-nav-item__icon-wrap app-nav-item__icon-wrap--muted">
                      <q-icon name="receipt" size="18px" />
                    </div>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="app-nav-item__label">Voucher Integration</q-item-label>
                    <q-item-label caption class="app-nav-item__caption">भुक्तानी एकीकरण</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>
          </nav>
        </q-scroll-area>

        <!-- User footer -->
        <div class="app-drawer__footer">
          <div class="app-drawer__user">
            <q-avatar size="36px" color="primary" text-color="white" class="app-drawer__user-avatar">
              {{ userInitial }}
            </q-avatar>
            <div class="app-drawer__user-info">
              <div class="app-drawer__user-name">{{ authStore.user.name }}</div>
              <div class="app-drawer__user-role">{{ authStore.user.designation }}</div>
            </div>
          </div>
          <q-select
            v-model="authStore.role"
            :options="authStore.roleOptions"
            emit-value
            map-options
            dense
            outlined
            label="Switch role (demo)"
            class="app-drawer__role-select lt-md q-mt-sm full-width"
            @update:model-value="authStore.setRole"
          />
        </div>
      </div>
    </q-drawer>

    <q-page-container class="bg-grey-1">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { office } from '@/mocks/office'

const authStore = useAuthStore()
const leftDrawerOpen = ref(true)

const budgetNav = [
  {
    label: 'Budget Entry',
    labelNp: 'विनियोजन प्रविष्टि',
    icon: 'account_balance',
    route: '/budget/entry',
  },
  {
    label: 'Commitments',
    labelNp: 'प्रतिबद्धता',
    icon: 'handshake',
    route: '/budget/commitments',
  },
  {
    label: 'Budget Control',
    labelNp: 'बजेट नियन्त्रण',
    icon: 'verified_user',
    route: '/budget/control',
  },
  {
    label: 'Rakamanantar',
    labelNp: 'रकमान्तर',
    icon: 'swap_horiz',
    route: '/budget/rakamanantar',
  },
  {
    label: 'Shrotantar',
    labelNp: 'स्रोतान्तर',
    icon: 'sync_alt',
    route: '/budget/shrotantar',
  },
  {
    label: 'Dashboard & Reports',
    labelNp: 'प्रतिवेदन',
    icon: 'bar_chart',
    route: '/budget/dashboard',
  },
  {
    label: 'Monthly Statement',
    labelNp: 'मासिक फाँटवारी',
    icon: 'receipt_long',
    route: '/budget/monthly-statement',
    badge: 'Due',
    badgeColor: 'warning',
  },
]

const userInitial = computed(() => {
  const name = authStore.user.nameEn || authStore.user.name || 'U'
  return name.charAt(0).toUpperCase()
})

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}
</script>

<style lang="scss" scoped>
@use 'sass:color';
.app-header {
  background: linear-gradient(135deg, $primary 0%, color.scale($primary, $lightness: -6%) 100%);

  &__title {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
  }

  &__title-np {
    font-size: 15px;
    font-weight: 500;
  }

  &__title-en {
    font-size: 11px;
    opacity: 0.82;
    font-weight: 400;
  }

  &__role-select {
    width: 200px;
    min-width: 180px;
  }
}

.app-drawer {
  background: #ffffff;
  border-right: 1px solid $grey-2 !important;

  &__inner {
    min-height: 100%;
  }

  &__brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 16px 12px;
    background: linear-gradient(180deg, rgba($primary, 0.06) 0%, transparent 100%);
    border-bottom: 1px solid $grey-2;
  }

  &__brand-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: $primary;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba($primary, 0.25);
  }

  &__brand-np {
    font-size: 13px;
    font-weight: 500;
    color: $grey-8;
    line-height: 1.3;
  }

  &__brand-en {
    font-size: 12px;
    font-weight: 500;
    color: $primary;
    margin-top: 2px;
  }

  &__brand-sub {
    font-size: 10px;
    color: $grey-6;
    margin-top: 1px;
  }

  &__meta {
    padding: 10px 16px 4px;
  }

  &__nav-area {
    flex: 1 1 auto;
    margin-top: 4px;
  }

  &__section {
    padding-bottom: 4px;

    &--secondary {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid $grey-2;
    }
  }

  &__section-label {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 8px 20px 4px;
  }

  &__section-en {
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: $primary;
    text-transform: uppercase;
  }

  &__section-np {
    font-size: 10px;
    color: $grey-6;
  }

  &__section-label--muted .app-drawer__section-en {
    color: $grey-6;
  }

  &__list {
    padding-top: 0;
    padding-bottom: 0;
  }

  &__footer {
    padding: 12px 16px 16px;
    border-top: 1px solid $grey-2;
    background: $grey-1;
  }

  &__user {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__user-name {
    font-size: 13px;
    font-weight: 500;
    color: $grey-8;
    line-height: 1.2;
  }

  &__user-role {
    font-size: 11px;
    color: $grey-6;
    margin-top: 2px;
  }

  &__role-select {
    :deep(.q-field__control) {
      background: #ffffff;
    }
  }
}

.app-nav-item {
  margin: 2px 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border-left: 3px solid transparent;
  min-height: 48px;
  transition: background 0.15s ease, border-color 0.15s ease;

  &:hover:not(.app-nav-item--active) {
    background: rgba($primary, 0.04);
  }

  &--active {
    background: rgba($primary, 0.09) !important;
    border-left-color: $primary;

    .app-nav-item__icon-wrap {
      background: $primary;
      color: #ffffff;
    }

    .app-nav-item__label {
      color: $primary;
      font-weight: 500;
    }
  }

  &--compact {
    min-height: 44px;
  }

  &__avatar {
    min-width: 36px;
    padding-right: 10px;
  }

  &__icon-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: rgba($primary, 0.08);
    color: $primary;
    transition: background 0.15s ease, color 0.15s ease;

    &--muted {
      background: $grey-2;
      color: $grey-6;
    }
  }

  &__label {
    font-size: 13px;
    line-height: 1.25;
    color: $grey-8;
  }

  &__caption {
    font-size: 11px;
    color: $grey-6;
    margin-top: 1px;
  }
}
</style>
