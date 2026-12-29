<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { TooltipPlacement } from 'ant-design-vue/es/tooltip'
import { computed } from 'vue'

defineOptions({
  name: 'ButtonIcon',
  inheritAttrs: false
})

interface Props {
  class?: string
  icon?: string
  tooltipContent?: string
  tooltipPlacement?: TooltipPlacement
  triggerParent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  class: 'h-36px text-icon',
  icon: '',
  tooltipContent: '',
  tooltipPlacement: 'bottom',
  triggerParent: false
})

function getPopupContainer(triggerNode: HTMLElement): HTMLElement {
  return (
    (props.triggerParent ? triggerNode.parentElement : document.body) ||
    document.body
  )
}

const DEFAULT_CLASS = 'h-[36px] text-icon'

const cls = computed(() => `${DEFAULT_CLASS} ${props.class}`)
</script>

<template>
  <ATooltip
    :title="tooltipContent"
    :placement="tooltipPlacement"
    :get-popup-container="getPopupContainer"
  >
    <AButton
      type="text"
      class="h-[36px] text-icon"
      :class="cls"
      v-bind="$attrs"
    >
      <div class="flex-center gap-8px">
        <slot>
          <Icon :icon="icon" />
        </slot>
      </div>
    </AButton>
  </ATooltip>
</template>
