<template>
	<div class="p-5 rounded-box mb-5 bg-base-100 border-base-300 border">
		<div class="flex justify-between mb-2.5 text-sm text-base-content">
			<span>Прогресс: {{ progress.toFixed(1) }}%</span>
			<span>Осталось: {{ estimatedTimeLeft }}</span>
		</div>
		<progress class="progress progress-primary w-full" :value="progress" max="100"></progress>
	</div>
</template>

<script setup lang="ts">
defineProps<{
	estimatedTimeLeft: string
	progress: number
}>()
</script>
