<template>
	<div class="card rounded-box mb-5 bg-base-100 border-base-300 border">
		<div class="card-body">
			<h3 class="card-title">Время ответа (мс)</h3>
			<div class="flex items-end gap-4 h-32 mt-4">
				<div class="flex-1 text-center" v-for="(count, time) in responseTimeBuckets" :key="time">
					<div class="text-xs text-base-content/80 mb-1.5">{{ time }}</div>
					<div class="h-[100px] bg-base-300 rounded-t-sm flex items-end relative">
						<div
							class="w-full rounded-t-sm transition-[height] bg-linear-to-t from-secondary to-primary"
							:style="{ height: getBucketHeight(count) + 'px' }"
						></div>
					</div>
					<div class="text-xs text-base-content/80 font-bold mt-1.5">{{ count }}</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
const { responseTimeBuckets } = defineProps<{ responseTimeBuckets: Record<string, number> }>()

const getBucketHeight = (count: number) => {
	const maxCount = Math.max(...Object.values(responseTimeBuckets))
	if (maxCount === 0) return 0
	return (count / maxCount) * 100
}
</script>
