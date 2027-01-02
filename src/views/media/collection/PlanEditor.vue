<script setup lang="ts">
import { computed, shallowRef, watch } from "vue"
import { Alert, Textarea } from "ant-design-vue"
import { collectionApi as api } from "@/services/modules/collection"
import type {
	PlanDraft,
	PlanInput,
	Schedule
} from "@/services/modules/collection/types"
import {
	useCommand,
	useRequestId,
	formatTime,
	weekdays,
	parseUrls
} from "./useCollection"

const props = defineProps<{ draft: PlanDraft }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const plan = "plan" in props.draft ? props.draft.plan : undefined
const batchId = shallowRef(
	"batchId" in props.draft ? props.draft.batchId : undefined
)
const unsupported = shallowRef<number[]>([])
const supportedUrls = shallowRef<string[]>([])
const sourceText = shallowRef(
	("urls" in props.draft ? props.draft.urls : (plan?.urls ?? [])).join("\n")
)
const urls = computed(() => parseUrls(sourceText.value))
const rule = plan?.schedule
const type = shallowRef<Schedule["type"]>(rule?.type ?? "daily")
const time = shallowRef(rule && rule.type !== "interval" ? rule.time : "02:00")
const minutes = shallowRef(rule?.type === "interval" ? rule.minutes : 60)
const days = shallowRef(rule?.type === "weekly" ? rule.weekdays : [1])
const name = shallowRef(plan?.name ?? "")
const zone = shallowRef(plan?.timeZone ?? "Asia/Shanghai")
const maxPages = shallowRef(plan?.maxPages ?? 10)
const nextRuns = shallowRef<string[]>([])
const { busy, perform } = useCommand()
const key = useRequestId()
const payload = computed<PlanInput>(() => {
	const schedule: Schedule =
		type.value === "interval"
			? { type: "interval", minutes: minutes.value }
			: type.value === "daily"
				? { type: "daily", time: time.value }
				: { type: "weekly", weekdays: days.value, time: time.value }
	return {
		name: name.value.trim() || undefined,
		timeZone: zone.value.trim(),
		schedule,
		maxPages: maxPages.value,
		...(batchId.value ? { batchId: batchId.value } : { urls: urls.value })
	}
})
watch(payload, () => {
	nextRuns.value = []
	unsupported.value = []
})
const valid = computed(
	() =>
		!!zone.value.trim() &&
		!!maxPages.value &&
		(batchId.value || (urls.value.length > 0 && urls.value.length <= 100)) &&
		(type.value === "interval"
			? !!minutes.value
			: /^([01]\d|2[0-3]):[0-5]\d$/.test(time.value)) &&
		(type.value !== "weekly" || days.value.length > 0)
)
function submit() {
	void perform(async () => {
		const input = payload.value
		if (!nextRuns.value.length) {
			const preview = await api.preview(input)
			if (input !== payload.value) return
			unsupported.value = preview.unsupportedLines
			supportedUrls.value = preview.urls
			if (!unsupported.value.length) nextRuns.value = preview.nextRuns
			return
		}
		if (plan) await api.edit(plan, input)
		else await api.create(input, key.get(input))
		emit("saved")
	})
}
function useSupported() {
	batchId.value = undefined
	sourceText.value = supportedUrls.value.join("\n")
}
</script>
<template>
	<a-modal
		open
		:title="plan ? '编辑定时采集' : '开启定时采集'"
		:ok-text="nextRuns.length ? '保存计划' : '预览执行时间'"
		:ok-button-props="{ disabled: !valid }"
		:confirm-loading="busy"
		:closable="!busy"
		:mask-closable="false"
		:cancel-button-props="{ disabled: busy }"
		@cancel="$emit('close')"
		@ok="submit">
		<a-form layout="vertical" :disabled="busy">
			<a-form-item label="计划名称"
				><a-input v-model:value="name" :maxlength="100" placeholder="可选"
			/></a-form-item>
			<a-form-item v-if="!batchId" label="网址（每行一个）" required
				><Textarea
					v-model:value="sourceText"
					:auto-size="{ minRows: 2, maxRows: 5 }"
			/></a-form-item>
			<p v-else>沿用批次 {{ batchId }} 的网址</p>
			<a-form-item label="运行频率">
				<a-radio-group
					v-model:value="type"
					:options="[
						{ value: 'interval', label: '固定间隔' },
						{ value: 'daily', label: '每天' },
						{ value: 'weekly', label: '每周' }
					]" />
			</a-form-item>
			<a-form-item v-if="type === 'weekly'" label="星期" required
				><a-select
					v-model:value="days"
					mode="multiple"
					:options="
						weekdays.map((day, index) => ({
							label: '周' + day,
							value: index + 1
						}))
					"
			/></a-form-item>
			<a-space wrap>
				<a-form-item v-if="type === 'interval'" label="间隔（分钟）"
					><a-input-number
						v-model:value="minutes"
						:min="1"
						:max="525600"
						:precision="0"
				/></a-form-item>
				<a-form-item v-else label="执行时间"
					><a-input v-model:value="time" type="time"
				/></a-form-item>
				<a-form-item label="时区"
					><a-input v-model:value="zone" placeholder="Asia/Shanghai"
				/></a-form-item>
				<a-form-item label="每站页数上限"
					><a-input-number
						v-model:value="maxPages"
						:min="1"
						:max="100"
						:precision="0"
				/></a-form-item>
			</a-space>
		</a-form>
		<Alert
			v-if="unsupported.length"
			type="warning"
			show-icon
			:message="
				'第 ' + unsupported.join('、') + ' 个网址无法采集，请调整后重新预览。'
			">
			<template #description>
				<a-button type="link" @click="useSupported">{{
					supportedUrls.length ? "仅使用可采集的网址" : "重新输入网址"
				}}</a-button>
			</template>
		</Alert>
		<Alert
			v-if="nextRuns.length"
			show-icon
			type="info"
			:message="'预计执行时间 · ' + payload.timeZone">
			<template #description
				><div>共 {{ supportedUrls.length }} 个网址</div>
				<div v-for="next in nextRuns" :key="next">
					{{ formatTime(next, payload.timeZone) }}
				</div>
				<span v-if="plan?.status === 'paused'"
					>保存后仍为暂停状态，恢复后开始执行。</span
				></template
			>
		</Alert>
	</a-modal>
</template>
