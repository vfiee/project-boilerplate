<script setup lang="ts">
defineOptions({
  name: 'LayoutModeCard'
})

const props = defineProps({
  mode: {
    type: String
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const slots = defineSlots()
const emit = defineEmits(['update:mode'])

import type { TooltipPlacement } from 'ant-design-vue/es/tooltip'

const layoutConfig: Record<
  string,
  {
    placement: TooltipPlacement
    headerClass: string
    menuClass: string
    mainClass: string
    title: string
  }
> = {
  vertical: {
    placement: 'bottom',
    headerClass: '',
    menuClass: 'w-1/3 h-full',
    mainClass: 'w-2/3 h-3/4',
    title: '左侧菜单模式'
  },
  // 'vertical-mix': {
  //   placement: 'bottom',
  //   headerClass: '',
  //   menuClass: 'w-1/4 h-full',
  //   mainClass: 'w-2/3 h-3/4',
  //   title: '左侧菜单混合模式'
  // },
  horizontal: {
    placement: 'bottom',
    headerClass: '',
    menuClass: 'w-full h-1/4',
    mainClass: 'w-full h-3/4',
    title: '顶部菜单模式'
  }
  // 'horizontal-mix': {
  //   placement: 'bottom',
  //   headerClass: '',
  //   menuClass: 'w-full h-1/4',
  //   mainClass: 'w-2/3 h-3/4',
  //   title: '顶部菜单混合模式'
  // }
}

function handleChangeMode(mode: string) {
  if (props.disabled) return

  emit('update:mode', mode)
}
</script>

<template>
  <div class="flex-center flex-wrap gap-x-32px gap-y-16px">
    <div
      v-for="(item, key) in layoutConfig"
      :key="key"
      class="flex cursor-pointer border-2px rounded-6px hover:border-primary"
      :class="[mode === key ? 'border-primary' : 'border-transparent']"
      @click="handleChangeMode(key)"
    >
      <a-tooltip :placement="item.placement" :title="item.title">
        <div
          class="h-64px w-96px gap-6px rd-4px p-6px shadow dark:shadow-coolGray-5"
          :class="[key.includes('vertical') ? 'flex' : 'flex-col']"
        >
          <slot :name="key"></slot>
        </div>
      </a-tooltip>
    </div>
  </div>
</template>

<style scoped></style>
