<script setup>
// One meta-driven field control, shared by the main form (DocTypeForm) and the
// child-table grid (DocTypeChildTable). Picks a Desk control by fieldtype and
// resolves a Dynamic Link's target DocType from a sibling value in `context`.
import { computed, defineAsyncComponent, ref } from "vue";
import DeskInput from "@/components/desk/DeskInput.vue";
import DeskTextarea from "@/components/desk/DeskTextarea.vue";
import DeskSelect from "@/components/desk/DeskSelect.vue";
import DeskLinkPicker from "@/components/desk/DeskLinkPicker.vue";
// Rich text (Text Editor) is heavy (TipTap) — load it only when such a field is actually rendered.
const RichTextEditor = defineAsyncComponent(() => import("@/components/RichTextEditor.vue"));

const props = defineProps({
	field: { type: Object, required: true },
	modelValue: { default: "" },
	// Sibling field values (the form object or the child row) — for Dynamic Link.
	context: { type: Object, default: () => ({}) },
	disabled: { type: Boolean, default: false },
	compact: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const NUMERIC = new Set(["Int", "Float", "Currency", "Percent"]);
const TEXTAREA = new Set([
	"Small Text",
	"Text",
	"Long Text",
	"Code",
	"HTML Editor",
	"Markdown Editor",
	"JSON",
]);

const kind = computed(() => {
	const t = props.field.fieldtype;
	if (t === "Attach" || t === "Attach Image") return "attach";
	if (t === "Link" || t === "Dynamic Link") return "link";
	if (t === "Select") return "select";
	if (t === "Check") return "check";
	if (t === "Date") return "date";
	if (t === "Datetime") return "datetime";
	// Text Editor is a WYSIWYG rich-text field in Frappe — render it the same way (not a textarea),
	// except in compact (child-grid) cells where a full editor won't fit.
	if (t === "Text Editor") return props.compact ? "textarea" : "richtext";
	if (TEXTAREA.has(t)) return props.compact ? "data" : "textarea";
	if (NUMERIC.has(t)) return "number";
	return "data";
});

// Link → options is the target DocType; Dynamic Link → options names the sibling
// field that holds the target DocType.
const linkDoctype = computed(() =>
	props.field.fieldtype === "Dynamic Link"
		? props.context[props.field.options] || ""
		: props.field.options || "DocType"
);
const linkDisabled = computed(
	() => props.disabled || (props.field.fieldtype === "Dynamic Link" && !linkDoctype.value)
);

const options = computed(() =>
	(props.field.options || "")
		.split("\n")
		.map((o) => o.trim())
		.filter(Boolean)
);

const val = computed({
	get: () => props.modelValue,
	set: (v) => emit("update:modelValue", v),
});
function onNumber(v) {
	emit("update:modelValue", v === "" || v === null || v === undefined ? null : Number(v));
}
function onCheck(e) {
	emit("update:modelValue", e.target.checked ? 1 : 0);
}

const uploading = ref(false);
const uploadError = ref("");

const isImageField = computed(
  () => props.field.fieldtype === "Attach Image"
);

const uploadedFileName = computed(() => {
  if (!props.modelValue) return "";
  return String(props.modelValue).split("/").pop();
});

async function onFileSelected(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  uploading.value = true;
  uploadError.value = "";

  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("is_private", "1");

    const response = await fetch("/api/method/upload_file", {
      method: "POST",
      body: formData,
      credentials: "include",
      headers: {
        "X-Frappe-CSRF-Token": window.csrf_token || "",
      },
    });

    const result = await response.json();

    if (!response.ok || !result.message?.file_url) {
      throw new Error(
        result.message || result.exc || "File upload failed."
      );
    }

    emit("update:modelValue", result.message.file_url);
  } catch (error) {
    uploadError.value = error.message || "Unable to upload file.";
  } finally {
    uploading.value = false;
    event.target.value = "";
  }
}

function removeUploadedFile() {
  emit("update:modelValue", "");
  uploadError.value = "";
}	

</script>

<template>
	<DeskLinkPicker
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
		
		v-if="kind === 'link'"
		v-model="val"
		:doctype="linkDoctype || 'DocType'"
		value-field="name"
		:disabled="linkDisabled"
		:placeholder="
			field.fieldtype === 'Dynamic Link' && !linkDoctype ? 'Pick type first' : 'Search…'
		"
	/>
	<DeskSelect v-else-if="kind === 'select'" v-model="val" :disabled="disabled">
		<option value="">—</option>
		<option v-for="o in options" :key="o" :value="o">{{ o }}</option>
	</DeskSelect>
	<label
		v-else-if="kind === 'check'"
		class="inline-flex items-center gap-2 text-xs text-ink-700 h-[34px]"
	>
		<input type="checkbox" :checked="!!modelValue" :disabled="disabled" @change="onCheck" />
		<span v-if="!compact">{{ __("Yes") }}</span>
	</label>
	<DeskInput v-else-if="kind === 'date'" v-model="val" type="date" :disabled="disabled" />
	<DeskInput
		v-else-if="kind === 'datetime'"
		v-model="val"
		type="datetime-local"
		:disabled="disabled"
	/>
	<RichTextEditor v-else-if="kind === 'richtext'" v-model="val" :editable="!disabled" />
	<DeskTextarea v-else-if="kind === 'textarea'" v-model="val" :rows="3" :disabled="disabled" />
	<DeskInput
		v-else-if="kind === 'number'"
		:model-value="modelValue"
		type="number"
		:disabled="disabled"
		@update:model-value="onNumber"
	/>
	<DeskInput v-else v-model="val" :disabled="disabled" />
</template>
