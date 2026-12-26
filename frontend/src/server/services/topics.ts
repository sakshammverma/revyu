/**
 * What customers can say they came for: the owner's list of services and good points shown as
 * chips in the review flow. A shop that lists "Bridal makeup" gives a customer who had bridal
 * makeup one tap to say so, in the words other people search for.
 *
 * CR-1: the owner names things, the customer decides which are true. An entry is a short noun,
 * never praise, so nothing here can put an opinion in a customer's mouth.
 */
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { schema, type DbLike } from "@/server/db";
import { HttpError } from "@/server/http";
import { updateTags } from "./adminOutlets";

const { tags } = schema;

export const MAX_TOPICS = 12;
export const topicsBody = z.object({
  topics: z
    .array(z.object({ id: z.guid().nullish(), label: z.string().trim().min(2).max(40) }))
    .min(1)
    .max(MAX_TOPICS),
});
export type TopicsBody = z.infer<typeof topicsBody>;

// Praise, rankings, stars, prices and contact details: an advertisement, not a service.
const NOT_A_SERVICE =
  /\b(best|no\.? ?1|number one|top|amazing|excellent|awesome|superb|outstanding|perfect|great|wonderful|fantastic|world ?class|cheapest|stars?|reviews?|ratings?|recommend(ed)?|guaranteed?)\b|https?:|www\.|@|\d{6,}|[₹$%!]/i;

export const isServiceName = (label: string) => !NOT_A_SERVICE.test(label);

/** Neutral ways to say "I came for this". Lower-cased unless it is an abbreviation (RO, AC, CCTV). */
export function phrasesFor(label: string): string[] {
  const said = label
    .split(" ")
    .map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase()))
    .join(" ");
  return [`came here for ${said}`, `went there for ${said}`, `my visit was for ${said}`, `I was there for ${said}`];
}

export async function getTopics(db: DbLike, outletId: string) {
  const rows = await db
    .select({ id: tags.id, label: tags.label })
    .from(tags)
    .where(and(eq(tags.outletId, outletId), eq(tags.active, true)))
    .orderBy(asc(tags.sortOrder));
  return {
    max: MAX_TOPICS,
    topics: rows.map((r) => {
      const label = r.label as Record<string, string>;
      return { id: r.id, label: label.en ?? Object.values(label)[0] ?? "" };
    }),
  };
}

export async function putTopics(db: DbLike, outletId: string, body: TopicsBody) {
  const rows = await db.select().from(tags).where(eq(tags.outletId, outletId));
  const byId = new Map(rows.map((r) => [r.id, r]));
  const seen = new Set<string>();
  const next = [];
  for (const [i, topic] of body.topics.entries()) {
    const key = topic.label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const old = topic.id ? byId.get(topic.id) : undefined;
    const oldLabel = (old?.label as Record<string, string> | undefined)?.en;
    const unchanged = old !== undefined && oldLabel === topic.label;
    // The starter chips ("Great packing") predate this rule; only new wording is checked.
    if (!unchanged && !isServiceName(topic.label)) throw new HttpError(422, "NOT_A_SERVICE", topic.label);
    const kept = unchanged ? (old.phrases as Record<string, string[]>).en : undefined;
    // A renamed chip is a new one: past events keep pointing at what was really tapped.
    next.push({ id: unchanged ? old.id : null, label: topic.label, phrases: kept?.length ? kept : phrasesFor(topic.label), sort_order: i, active: true });
  }
  await updateTags(db, outletId, { tags: next });
  return getTopics(db, outletId);
}
