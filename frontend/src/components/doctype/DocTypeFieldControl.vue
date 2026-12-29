
<template>
	<div v-if="kind === 'attach'" class="space-y-2">
		<input
			type="file"
			:accept="isImageField ? 'image/*' : undefined"
			:disabled="disabled || uploading"
			@change="onFileSelected"
			class="block w-full text-sm"
		/>

		<p v-if="uploading" class="text-xs text-ink-500">
			Uploading file...
		</p>

		<div v-if="modelValue" class="space-y-2">
			<img
				v-if="isImageField"
				:src="modelValue"
				alt="Uploaded site photo"
				class="max-w-full max-h-64 rounded border object-contain"
			/>

			<a
				:href="modelValue"
				target="_blank"
				rel="noopener noreferrer"
				class="text-sm underline"
			>
				{{ uploadedFileName }}
			</a>

			<button
				v-if="!disabled"
				type="button"
				class="text-xs text-red-600"
				@click="removeUploadedFile"
			>
				Remove file
			</button>
		</div>

		<p v-if="uploadError" class="text-xs text-red-600">
			{{ uploadError }}
		</p>
	</div>

	<DeskLinkPicker
		v-else-if="kind === 'link'"
		v-model="val"
		:doctype="linkDoctype || 'DocType'"
		value-field="name"
		:disabled="linkDisabled"
		:placeholder="
			field.fieldtype === 'Dynamic Link' && !linkDoctype ? 'Pick type first' : 'Search…'
		"
	/>
