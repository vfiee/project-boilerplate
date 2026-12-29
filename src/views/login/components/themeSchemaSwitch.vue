<script setup lang="ts">
import type { ThemeScheme } from '@/config'
import type { TooltipPlacement } from 'ant-design-vue/es/tooltip'
import ButtonIcon from '@/components/buttonIcon/index.vue'
import { computed } from 'vue'

defineOptions({ name: 'ThemeSchemaSwitch' })

interface Props {
  showTooltip?: boolean
  themeSchema?: ThemeScheme
  tooltipPlacement?: TooltipPlacement
}

const props = withDefaults(defineProps<Props>(), {
  showTooltip: true,
  themeSchema: 'light',
  tooltipPlacement: 'bottom'
})

const emit = defineEmits<{
  switch: []
}>()

function handleSwitch() {
  emit('switch')
}

const icons: Record<ThemeScheme, string> = {
  light: 'material-symbols:sunny',
  dark: 'material-symbols:nightlight-rounded',
  auto: 'material-symbols:hdr-auto'
}

const tooltipMap: Record<ThemeScheme, string> = {
  light: '浅色',
  dark: '深色',
  auto: '自动'
}

const icon = computed(() => icons[props.themeSchema])

const tooltipContent = computed(() => {
  if (!props.showTooltip) return ''
  return tooltipMap[props.themeSchema]
})
</script>

<template>
  <ButtonIcon
    :icon="icon"
    :tooltip-content="tooltipContent"
    :tooltip-placement="tooltipPlacement"
    @click="handleSwitch"
  />
</template>
