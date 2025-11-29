<template>
	<div
		class="stats bg-base-100 border-base-300 border grid-cols-4 grid-rows-2 stats-vertical md:stats-horizontal w-full mb-5"
	>
		<div class="stat w-full">
			<div class="stat-title">Отправлено</div>
			<div class="stat-value large">{{ displayedStats.sent.toLocaleString() }}</div>
		</div>
		<div class="stat">
			<div class="stat-title">RPS</div>
			<div class="stat-value">{{ rps }}/сек</div>
		</div>

		<div class="stat *:text-success">
			<div class="stat-title">Успешно</div>
			<div class="stat-value large">{{ displayedStats.success.toLocaleString() }}</div>
		</div>

		<div class="stat">
			<div class="stat-title">Среднее время</div>
			<div class="stat-value">{{ averageResponseTime }} мс</div>
		</div>
		<div class="stat *:text-error">
			<div class="stat-title">Ошибки</div>
			<div class="stat-value large">{{ displayedStats.errors.toLocaleString() }}</div>
		</div>

		<div class="stat">
			<div class="stat-title">Макс. время</div>
			<div class="stat-value">{{ maxResponseTime }} мс</div>
		</div>
		<div class="stat">
			<div class="stat-title">Время</div>
			<div class="stat-value">{{ elapsedTime }}</div>
		</div>

		<div class="stat">
			<div class="stat-title">Активных запросов</div>
			<div class="stat-value">{{ activeRequests }}</div>
		</div>
	</div>
</template>

<script setup lang="ts">
defineProps<{
	displayedStats: {
		sent: number
		success: number
		errors: number
	}
	elapsedTime: string
	averageResponseTime: number
	rps: number
	maxResponseTime: number
	activeRequests: number
}>()
</script>
