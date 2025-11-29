<template>
	<div class="card rounded-box mb-5 bg-base-100 border-base-300 border">
		<div class="card-body w-md">
			<!-- <fieldset class="fieldset">
          <label class="label">Email</label>
          <input type="email" class="input" placeholder="Email" />
          <label class="label">Password</label>
          <input type="password" class="input" placeholder="Password" />
          <div><a class="link link-hover">Forgot password?</a></div>
          <button class="btn btn-neutral mt-4">Login</button>
        </fieldset> -->
			<!-- <div class="input-group">
				<label for="requestsCount">Общее количество запросов:</label>
				<input id="requestsCount" v-model.number="requestsCount" type="number" min="1" :disabled="isTesting" />
			</div> -->
			<label class="label">Сколько будет запросов?</label>
			<label class="input">
				<input
					type="number"
					v-model.number="requestsCount"
					:min="0"
					:max="5e4"
					placeholder="Бесконечно (нет)"
					:disabled="isTesting"
				/>
				<span class="label border-0">/ {{ 5e4 }}</span>
			</label>

			<label class="label">А параллельных запросов?</label>
			<label class="input">
				<input type="number" v-model.number="concurrent" min="1" max="1000" placeholder="0" :disabled="isTesting" />
			</label>

			<label class="label">И длительность теста?</label>
			<label class="input">
				<input type="number" v-model.number="duration" min="1" placeholder="0" :disabled="isTesting" />
				<span class="label">сек</span>
			</label>

			<div class="join mt-4">
				<button
					class="btn btn-soft btn-primary join-item"
					@click="$emit('start')"
					:disabled="isTesting || !requestsCount"
				>
					Старт нагрузочного теста
				</button>

				<button @click="$emit('stop')" :disabled="!isTesting" class="btn btn-soft btn-error join-item">
					<Icon icon="bx:x" />
				</button>
				<button @click="$emit('reset')" :disabled="isTesting" class="btn btn-soft btn-warning">
					<Icon icon="bx:refresh" />
				</button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

defineProps<{ isTesting: boolean }>()
defineEmits<{
	start: []
	stop: []
	reset: []
}>()

const requestsCount = defineModel<number>('requests', { required: true })
const concurrent = defineModel<number>('concurrent', { required: true })
const duration = defineModel<number>('duration', { required: true })
</script>
