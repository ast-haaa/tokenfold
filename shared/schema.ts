import { z } from "zod";
import { byId } from "./catalog.ts";
export const fields = [
  "model",
  "requests",
  "input",
  "output",
  "task",
  "quality",
  "prefix",
  "batch",
] as const;
const integer = (min: number, max: number) =>
  z.number().finite().int().min(min).max(max);
export const lineSchema = z
  .object({
    model: z
      .string()
      .refine((id) => Object.hasOwn(byId, id), "Choose a listed model"),
    requests: integer(1, 1_000_000_000),
    input: integer(1, 96_000),
    output: integer(1, 8192),
    task: z.enum(["chat", "extract", "summary", "code", "rag", "agent"]),
    quality: z.enum(["frontier", "balanced", "economy"]),
    prefix: integer(0, 100),
    batch: integer(0, 100),
  })
  .strict();
export const linesSchema = z.array(lineSchema).min(1).max(8);
export const intakeSchema = z
  .object({
    lines: z
      .array(
        lineSchema.extend({
          inferred: z
            .array(z.enum(fields))
            .max(8)
            .transform((items) => Array.from(new Set(items))),
        }),
      )
      .min(1)
      .max(8),
  })
  .strict();
export type Line = z.infer<typeof lineSchema>;
export type ReviewedLine = Line & { inferred?: (keyof Line)[] };
export const sample: Line = {
  model: "gpt-4o",
  requests: 100000,
  input: 2000,
  output: 500,
  task: "chat",
  quality: "balanced",
  prefix: 50,
  batch: 20,
};
export function publicLines(lines: ReviewedLine[]): Line[] {
  return lines.map((line) =>
    lineSchema.parse(Object.fromEntries(fields.map((key) => [key, line[key]]))),
  );
}
