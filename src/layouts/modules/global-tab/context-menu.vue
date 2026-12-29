<script setup lang="ts">
import { useTabStore } from '@/stores'
import { Icon } from '@iconify/vue'
import type { Trigger } from 'ant-design-vue/es/dropdown/props'
import { computed } from 'vue'

defineOptions({
  name: 'ContextMenu'
})

type DropdownKey =
  | 'closeCurrent'
  | 'closeOther'
  | 'closeLeft'
  | 'closeRight'
  | 'closeAll'

interface DropdownOption {
  key: DropdownKey
  label: string
  icon: string
  disabled?: boolean
}

interface Props {
  tabId: string
  trigger?: Trigger[]
  excludeKeys?: DropdownKey[]
  disabledKeys?: DropdownKey[]
}

const props = withDefaults(defineProps<Props>(), {
  trigger: () => ['contextmenu'],
  excludeKeys: () => [],
  disabledKeys: () => []
})

const { removeTab, clearTabs, clearLeftTabs, clearRightTabs } = useTabStore()

const options = computed<DropdownOption[]>(() => {
  const opts: DropdownOption[] = [
    {
      key: 'closeCurrent',
      label: '关闭当前',
      icon: 'ant-design:close-outlined'
    },
    {
      key: 'closeOther',
      label: '关闭其它',
      icon: 'ant-design:column-width-outlined'
    },
    {
      key: 'closeLeft',
      label: '关闭左侧',
      icon: 'mdi:format-horizontal-align-left'
    },
    {
      key: 'closeRight',
      label: '关闭右侧',
      icon: 'mdi:format-horizontal-align-right'
    },
    {
      key: 'closeAll',
      label: '关闭全部',
      icon: 'ant-design:line-outlined'
    }
  ]
  const { excludeKeys, disabledKeys } = props

  const result = opts.filter((opt) => !excludeKeys.includes(opt.key))

  disabledKeys.forEach((key) => {
    const opt = result.find((item) => item.key === key)
    if (opt) {
      opt.disabled = true
    }
  })

  return result
})

const dropdownAction: Record<DropdownKey, () => void> = {
  closeCurrent() {
    removeTab(props.tabId)
  },
  closeOther() {
    clearTabs([props.tabId])
  },
  closeLeft() {
    clearLeftTabs(props.tabId)
  },
  closeRight() {
    clearRightTabs(props.tabId)
  },
  closeAll() {
    clearTabs()
  }
}
</script>

<template>
  <ADropdown :trigger="trigger" placement="bottom" destroy-popup-on-hide>
    <slot></slot>
    <template #overlay>
      <AMenu>
        <AMenuItem
          v-for="option in options"
          :key="option.key"
          :disabled="option.disabled"
          @click="dropdownAction[option.key]"
        >
          <div class="flex-y-center gap-12px">
            <Icon :icon="option.icon" class="text-20px" />
            <span>{{ option.label }}</span>
          </div>
        </AMenuItem>
      </AMenu>
    </template>
  </ADropdown>
</template>
