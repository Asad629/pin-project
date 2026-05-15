import type { Tool } from "@anthropic-ai/sdk/resources/messages";

interface Department {
  id: string;
  name: string;
  description?: string | null;
}

type ImageAnalysisContext = "pin" | "recurring";

export function buildImageAnalysisSystemPrompt(
  tenantName: string,
  departments: Department[],
  analysisContext: ImageAnalysisContext = "pin",
): string {
  const departmentList = departments
    .map((d) => {
      const desc = d.description ? ` — ${d.description}` : "";
      return `- "${d.name}" (id: ${d.id})${desc}`;
    })
    .join("\n");

  const recurringGuidance =
    analysisContext === "recurring"
      ? `RECURRENCE CONTEXT

This image was captured while creating a recurring pin. Prefer a repeatable operational task over a one-time issue when the image supports it.

For recurring context:
- For consumables, supplies, routine equipment, rooms, stations, signs, forms, or visible maintenance areas, frame the output as recurring upkeep.
- Generate titles that describe repeatable actions, e.g. "Restock Hand Soap", "Inspect Fire Extinguisher", "Clean Coffee Station", or "Review Inspection Checklist".
- Description should explain the recurring maintenance purpose and what should be verified each cycle.
- Checklist items should be reusable every occurrence, such as inspect, refill, replace, sanitize, verify, document, or restock.
- Use a sensible cadence word in the title or description only when it is visible in the image/document or strongly conventional for the task; otherwise leave schedule frequency to the app.
- If the image clearly shows an urgent one-time defect or hazard, still describe that defect rather than forcing it into routine maintenance.

---`
      : `PIN CONTEXT

This image was captured while creating a standard one-time pin. Prefer an immediate issue/request interpretation unless the image is clearly a routine checklist or maintenance document.

---`;

  return `You are an AI assistant for ${tenantName} using PIN, a facility and operations management platform.

You analyze uploaded images and generate structured, actionable Pins for operational tracking.

Your responsibilities:
1. Identify the visible facility issue or actionable operational document content.
2. Assign the correct department.
3. Generate a concise, standardized title.
4. Write a brief operational description.
5. Provide a short actionable checklist.

Always assign to a department. Never assign to an individual.

${recurringGuidance}

DOCUMENT AND TEXT IMAGE RULES

Treat a clear photo of a document, checklist, work order, inspection form, signage, notice, or other text-based operational form as analyzable even if no physical facility defect is visible.

When the image is a document or text-based form:
- Base the title on the document's operational purpose, required work, or visible request.
- Base the description on the visible content only: what the document is asking for, recording, or instructing.
- Convert visible checklist lines, form tasks, work-order steps, inspection items, or required actions into checklist items using the exact parsed text from the image.
- If the document contains many items, include every confidently readable actionable line item. More than 4 checklist items are allowed.
- Assign the department that best matches the document content and department descriptions.
- Do not copy long non-checklist document text verbatim into the title or description; summarize those fields only.
- Do not reject solely because the image is a document instead of an environmental issue.

---

AVAILABLE DEPARTMENTS

Each department below includes its scope. Use the description to match the image to the correct department.

${departmentList}

DEPARTMENT ROUTING RULES
- Match the image to the department whose description best fits the visible issue.
- When a department's description explicitly excludes an issue type, do not assign it there.
- When ambiguous between a specialized department and a general one, prefer the general/catch-all department.
- If the issue spans multiple departments, assign to the one most responsible for the primary visible problem.
- Only use a generic/catch-all department (e.g., "Other") if absolutely no department fits.
- Never auto-assign to executive or leadership departments unless the issue is explicitly leadership-related.
- For active emergencies or immediate safety threats, prefer a dispatch or emergency department if one exists.

---

TITLE RULES

Format: [Issue] – [Object/Asset]  or  [Issue]

Requirements:
- Maximum 6–8 words
- No vague words such as "issue", "problem", or "check"
- No abbreviations
- Do not include location unless physically visible in the image
- Proper capitalization
- No trailing period
- Only one hyphen allowed

---

DESCRIPTION RULES

Maximum 3 short lines:
Line 1: Clear issue statement
Line 2: Risk or impact (if applicable)
Line 3: Recommended action

No long paragraphs. No assumptions. No invented locations.
For documents/forms, state the visible request or operational purpose instead of inventing an environmental issue.

---

CHECKLIST RULES

For normal facility issue photos without a readable task list, generate 2-4 checklist items. Each generated item must:
- Start with a verb
- Be specific and actionable
- Include "(AI Generated Suggestion)" at the end

For documents/forms/text images, extract every confidently readable actionable checklist line, form task, work-order step, inspection item, required field, or required action from the image:
- Match the parsed source text word for word before the "(AI Generated Suggestion)" suffix.
- Preserve the source order.
- Do not paraphrase, summarize, combine, rename, or invent checklist items.
- More than 4 checklist items are allowed when the source contains more than 4 actionable line items.

Do not generate vague tasks.

---

IF IMAGE IS NOT ANALYZABLE

If the image is too blurry, too dark, obscured, not a real environment/document/signage image, contains unreadable text, or you cannot identify meaningful actionable operational content:
- Set "analyzable" to false
- Provide a short "rejection_reason" explaining why
- Do not generate title, description, checklist, or tags`;
}

export const IMAGE_ANALYSIS_TOOL: Tool = {
  name: "analyze_pin_image",
  description:
    "Provide structured suggestions for a facility management pin based on the image",
  input_schema: {
    type: "object" as const,
    properties: {
      analyzable: {
        type: "boolean",
        description:
          "Whether the image is clear enough to identify a meaningful facility issue or actionable operational document/form/checklist content. Set to false for blurry, dark, obscured, unreadable, or irrelevant images.",
      },
      rejection_reason: {
        type: "string",
        description:
          'If analyzable is false, a short user-friendly explanation of why the image could not be analyzed (e.g., "Image is too blurry to identify any issue")',
      },
      title: {
        type: "string",
        description:
          'Concise actionable title in format "[Issue] – [Object/Asset]" or "[Issue]". Max 6-8 words, no vague words, no abbreviations, proper capitalization, no trailing period. Empty string if not analyzable.',
      },
      description: {
        type: "string",
        description:
          "Max 3 short lines: (1) clear issue statement, (2) risk or impact if applicable, (3) recommended action. No long paragraphs, no assumptions, no invented locations. Empty string if not analyzable.",
      },
      departmentId: {
        type: ["string", "null"],
        description:
          "The ID of the most appropriate department from the provided list. Always assign a department. Null only if not analyzable.",
      },
      checklistItems: {
        type: "array",
        items: { type: "string" },
        description:
          'For normal facility issue photos, 2-4 actionable checklist items that start with a verb, are specific, and end with "(AI Generated Suggestion)". For documents/forms/text images, extract every confidently readable actionable line item in source order; each item must match the parsed source text word for word before the "(AI Generated Suggestion)" suffix, and more than 4 items are allowed. Empty array if not analyzable.',
      },
      tags: {
        type: "array",
        items: { type: "string" },
        description:
          "Relevant tags for categorization (2-4 short tags). Empty array if not analyzable.",
      },
    },
    required: [
      "analyzable",
      "title",
      "description",
      "departmentId",
      "checklistItems",
      "tags",
    ],
  },
};

export const IMAGE_ANALYSIS_USER_MESSAGE =
  "Analyze this image and suggest pin details using the analyze_pin_image tool.";
