import type { Ref } from 'vue'
import { computed, ref as deepRef, shallowRef } from 'vue'

interface EditableRefOptions {
	/**
	 * @default false
	 */
	shallow?: boolean
}
export function editableRef<T = any>(defaultValue: T, set: (newValue: T) => T): Ref<T>
export function editableRef<T = any>(defaultValue: T, set: (newValue: T) => T, options: EditableRefOptions): Ref<T>

/**
 * Creating a reactive variable via `ref` or `shallowRef`, and when changing the value,
 * it will be the return value from the callback.
 * @param defaultValue
 * @param set
 * @param options
 *
 * @returns the `ref` or `shallowRef`
 *
 * @example const size = editableRef(40, (newVal) => Math.min(100, Math.max(0, newVal)), { shallow: true })
 * @example const margin = editableRef(0, (newVal) => Math.min(100, Math.max(0, newVal)))
 */
export function editableRef<T = any>(defaultValue: T, set: (newValue: T) => T, options?: EditableRefOptions): Ref<T> {
	const { shallow = false } = options ?? {}
	const data = shallow ? shallowRef(defaultValue) : deepRef(defaultValue)

	return computed({ get: () => data.value, set: (v) => (data.value = set(v)) })
}
