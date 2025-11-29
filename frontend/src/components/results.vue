<template>
	<div class="card bg-base-100 border-base-300 border">
		<div class="card-body">
			<h3 class="card-title">Последние запросы ({{ results.length }})</h3>

			<div class="h-[400px] w-1/2 overflow-x-auto mt-4">
				<table class="table">
					<thead>
						<tr>
							<th></th>
							<th>Заняло времени</th>
							<th>Время</th>
							<th>Статус</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="result in results" :key="result.id" class="hover:bg-base-300">
							<th class="font-mono">#{{ result.id }}</th>
							<td>{{ result.duration }}мс</td>
							<td class="font-mono text-xs">{{ result.timestamp }}</td>
							<td :class="result.success ? 'text-success' : 'text-error'">{{ result.success ? '✓' : '✗' }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
type Result = {
	success: boolean
	id: number
	duration: number
	timestamp: string
	status?: string | number
	error?: string
}
defineProps<{ results: Result[] }>()
</script>
