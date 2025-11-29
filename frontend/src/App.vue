<template>
	<div class="load-test p-5">
		<Form
			v-model:concurrent="concurrent"
			v-model:duration="duration"
			v-model:requests="requestsCount"
			:is-testing
			@start="startTest()"
			@stop="stopTest()"
			@reset="resetStats()"
		/>

		<Stats :active-requests :average-response-time :displayed-stats :elapsed-time :max-response-time :rps />

		<Progress :progress :estimated-time-left />

		<Error v-if="lastError" :error-msg="`Последняя ошибка: ${lastError}`" />

		<ResponseTimes :response-time-buckets />

		<Results :results="displayedResults" />
	</div>
</template>

<script setup lang="ts">
import { $fetch } from 'ofetch'
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import Error from './components/error.vue'
import Form from './components/form.vue'
import Progress from './components/progress.vue'
import ResponseTimes from './components/response-times.vue'
import Results from './components/results.vue'
import Stats from './components/stats.vue'

type Result = {
	success: boolean
	id: number
	duration: number
	timestamp: string
	status?: string | number
	error?: string
}

const requestsCount = shallowRef(10000)
const concurrent = shallowRef(50)
const duration = shallowRef(60)
const isTesting = shallowRef(false)

const actualStats = ref({
	sent: 0,
	success: 0,
	errors: 0,
})

const displayedStats = ref({
	sent: 0,
	success: 0,
	errors: 0,
})

const startTime = shallowRef<number>(0)
const currentTime = shallowRef<number>(0)
const results = ref<Result[]>([])
const displayedResults = ref<Result[]>([])
const lastError = shallowRef<string | null>(null)

let testController: AbortController | undefined
let updateInterval: ReturnType<typeof setInterval> | undefined

const responseTimes = ref<number[]>([])
const activeRequests = shallowRef(0)

const maxDisplayedResults = shallowRef(50)
const responseTimeBuckets = ref({
	'0-100': 0,
	'100-500': 0,
	'500-1000': 0,
	'1000-2000': 0,
	'2000+': 0,
})

const elapsedTime = computed(() => {
	if (!startTime.value) return '0s'
	const elapsed = Math.floor((currentTime.value - startTime.value) / 1000)
	const minutes = Math.floor(elapsed / 60)
	const seconds = elapsed % 60
	return `${minutes}:${seconds.toString().padStart(2, '0')}`
})
const progress = computed(() => {
	if (duration.value > 0) {
		const elapsed = (currentTime.value - startTime.value) / 1000
		return Math.min((elapsed / duration.value) * 100, 100)
	}
	return (displayedStats.value.sent / requestsCount.value) * 100
})
const estimatedTimeLeft = computed(() => {
	if (!startTime.value || progress.value >= 100) return '0s'
	const elapsed = (currentTime.value - startTime.value) / 1000
	const remaining = duration.value - elapsed
	return `${Math.ceil(remaining)}с`
})
const averageResponseTime = computed(() => {
	if (responseTimes.value.length === 0) return 0
	const sum = responseTimes.value.reduce((a, b) => a + b, 0)
	return Math.round(sum / responseTimes.value.length)
})
const maxResponseTime = computed(() => {
	return responseTimes.value.length > 0 ? Math.max(...responseTimes.value) : 0
})
const rps = computed(() => {
	if (!startTime.value) return 0
	const elapsed = (currentTime.value - startTime.value) / 1000
	if (elapsed === 0) return 0
	return Math.round(displayedStats.value.sent / elapsed)
})

const startTest = async () => {
	actualStats.value = { sent: 0, success: 0, errors: 0 }
	displayedStats.value = { sent: 0, success: 0, errors: 0 }
	results.value = []
	displayedResults.value = []
	responseTimes.value = []
	responseTimeBuckets.value = {
		'0-100': 0,
		'100-500': 0,
		'500-1000': 0,
		'1000-2000': 0,
		'2000+': 0,
	}
	lastError.value = null
	startTime.value = Date.now()
	currentTime.value = Date.now()
	isTesting.value = true

	testController = new AbortController()
	startUIUpdate()

	try {
		if (duration.value > 0) {
			await runDurationTest()
		} else {
			await runCountTest()
		}
	} catch (error: any) {
		if (error.name !== 'AbortError') {
			lastError.value = error.message
		}
	} finally {
		stopUIUpdate()
		isTesting.value = false
		testController = undefined
		updateDisplayedData()
	}
}

const runCountTest = async () => {
	const totalRequests = requestsCount.value
	let completedRequests = 0

	while (completedRequests < totalRequests && isTesting.value) {
		const batchSize = Math.min(concurrent.value, totalRequests - completedRequests)
		const promises = []

		for (let i = 0; i < batchSize; i++) {
			if (!isTesting.value) break

			promises.push(makeRequest(completedRequests + i + 1))
			actualStats.value.sent++
		}

		await Promise.allSettled(promises)
		completedRequests += batchSize
	}
}

const runDurationTest = async () => {
	const endTime = Date.now() + duration.value * 1000

	while (Date.now() < endTime && isTesting.value) {
		const promises = []

		for (let i = 0; i < concurrent.value; i++) {
			if (!isTesting.value || Date.now() >= endTime) break

			promises.push(makeRequest(actualStats.value.sent + 1))
			actualStats.value.sent++
		}

		// Ждем завершения текущего батча или небольшой таймаут
		if (promises.length > 0) {
			await Promise.race([Promise.allSettled(promises), new Promise((resolve) => setTimeout(resolve, 100))])
		} else {
			await delay(10)
		}
	}
}

const makeRequest = async (requestId: number) => {
	activeRequests.value++
	const requestStart = Date.now()

	try {
		// Добавляем случайные параметры для избежания кеширования
		const timestamp = Date.now()
		const randomParam = Math.random().toString(36).substring(7)

		const response = await $fetch(
			/* &offset=${Math.floor(Math.random() * 501)} */
			`http://localhost:4000/items?t=${timestamp}&r=${randomParam}`,
			{
				signal: testController!.signal,
				timeout: 30000,
			},
		)

		const duration = Date.now() - requestStart
		responseTimes.value.push(duration)
		updateResponseTimeBucket(duration)
		actualStats.value.success++

		addResult({
			id: requestId,
			success: true,
			duration: duration,
			status: response.status,
			timestamp: new Date().toLocaleTimeString(),
		})

		return response
	} catch (error: any) {
		const duration = Date.now() - requestStart
		actualStats.value.errors++
		lastError.value = error.message
		updateResponseTimeBucket(duration)

		addResult({
			id: requestId,
			success: false,
			duration: duration,
			error: error.message,
			timestamp: new Date().toLocaleTimeString(),
		})

		throw error
	} finally {
		activeRequests.value--
	}
}

const updateResponseTimeBucket = (duration: number) => {
	if (duration <= 100) {
		responseTimeBuckets.value['0-100']++
	} else if (duration <= 500) {
		responseTimeBuckets.value['100-500']++
	} else if (duration <= 1000) {
		responseTimeBuckets.value['500-1000']++
	} else if (duration <= 2000) {
		responseTimeBuckets.value['1000-2000']++
	} else {
		responseTimeBuckets.value['2000+']++
	}
}

const addResult = (result: Result) => {
	results.value.unshift(result)
	if (results.value.length > 1000) {
		results.value = results.value.slice(0, 1000)
	}
}

const startUIUpdate = () => {
	updateInterval = setInterval(() => {
		updateDisplayedData()
	}, 200)
}

const stopUIUpdate = () => {
	if (updateInterval) {
		clearInterval(updateInterval)
		updateInterval = undefined
	}
}

const updateDisplayedData = () => {
	displayedStats.value = { ...actualStats.value }
	displayedResults.value = results.value.slice(0, maxDisplayedResults.value)
	currentTime.value = Date.now()
}

const stopTest = () => {
	isTesting.value = false
	if (testController) {
		testController.abort('Тест остановлен пользователем')
	}
}

const resetStats = () => {
	actualStats.value = { sent: 0, success: 0, errors: 0 }
	displayedStats.value = { sent: 0, success: 0, errors: 0 }
	results.value = []
	displayedResults.value = []
	responseTimes.value = []
	responseTimeBuckets.value = {
		'0-100': 0,
		'100-500': 0,
		'500-1000': 0,
		'1000-2000': 0,
		'2000+': 0,
	}
	lastError.value = null
	startTime.value = 0
	currentTime.value = 0
}

const delay = (ms = 1000) => {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

onBeforeUnmount(() => {
	stopTest()
	stopUIUpdate()
})
</script>
