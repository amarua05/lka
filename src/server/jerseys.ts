import { z } from "zod";
import { Kit, Version, Size, Condition, JerseyStatus, MatchUse, type JerseyImage, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { uploadJerseyImage, destroyImage } from "@/lib/cloudinary";
import { HttpError } from "./orders";

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function deriveSeasonStart(season: string): number {
  const match = season.trim().match(/^(\d{4})/);
  if (!match) throw new HttpError(422, "season");
  return Number(match[1]);
}

const jerseySchema = z.object({
  teamId: z.coerce.number().int(),
  season: z.string().trim().min(1).max(20),
  kit: z.nativeEnum(Kit),
  version: z.nativeEnum(Version),
  size: z.nativeEnum(Size),
  condition: z.nativeEnum(Condition).optional(),
  flaws: z.string().trim().max(600).optional(),
  matchUse: z.nativeEnum(MatchUse).optional(),
  priceCents: z.coerce.number().int().positive(),
  playerName: z.string().trim().max(14).optional(),
  playerNumber: z.string().trim().max(2).optional(),
  notes: z.string().trim().max(2000).optional(), // the form stops at 1000, but every line break arrives as two characters
});

/** Picks the first free slug, appending -2, -3, ... on collision (live admin input can repeat team/season/kit at a different size). */
async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  let n = 1;
  while (await prisma.jersey.findUnique({ where: { slug }, select: { id: true } })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
}

/** The form that adding and editing both send: the fields, plus `images` in display order (a file, or the id of a photo the shirt already has). */
export async function readJerseyForm(req: Request) {
  const form = await req.formData();
  const photos = await Promise.all(
    form
      .getAll("images")
      .filter((p) => typeof p === "string" || p.size > 0)
      .map(async (p) => (typeof p === "string" ? p : `data:${p.type};base64,${Buffer.from(await p.arrayBuffer()).toString("base64")}`)),
  );
  return { raw: Object.fromEntries(form), photos };
}

async function parseJersey(raw: unknown) {
  const input = jerseySchema.parse(raw);
  const team = await prisma.team.findUnique({ where: { id: input.teamId } });
  if (!team) throw new HttpError(400, "team");
  return { team, fields: { ...input, seasonStart: deriveSeasonStart(input.season), playerName: input.playerName || null, playerNumber: input.playerNumber || null, notes: input.notes || null, flaws: input.flaws || null, condition: input.condition ?? null, matchUse: input.matchUse ?? null } };
}

/** Uploads the new photos, keeps the ones the shirt already has, and returns them all in order. */
async function storePhotos(photos: string[], current: JerseyImage[] = []) {
  const saved = (photo: string) => current.find((img) => img.id === photo);
  // Only file contents may reach the uploader: it would read any other string as a path or web address.
  if (photos.some((p) => !p.startsWith("data:") && !saved(p))) throw new HttpError(409, "photos_changed");
  const stored = await Promise.all(photos.map((p) => saved(p) ?? uploadJerseyImage(p)));
  return stored.map(({ url, publicId }, position) => ({ url, publicId, position }));
}

/** Runs after the database is done: a leftover file is harmless, a shirt pointing at a deleted one is not. */
async function destroyPhotos(images: JerseyImage[]) {
  const results = await Promise.allSettled(images.map((img) => destroyImage(img.publicId)));
  for (const r of results) if (r.status === "rejected") console.error("cloudinary destroy failed", r.reason);
}

export async function createJersey(raw: unknown, photos: string[]) {
  const { team, fields } = await parseJersey(raw);
  const slug = await uniqueSlug(`${team.slug}-${slugify(fields.season)}-${fields.kit.toLowerCase()}`);

  // Upload before writing anything to the DB: if a photo upload fails, nothing is
  // half-created (a partial DB write with a guessed-wrong slug is worse than a retry).
  const images = await storePhotos(photos);
  return prisma.jersey.create({ data: { ...fields, slug, images: { create: images } } });
}

/** Saves the whole form. The slug stays as it was, so links people already shared keep working. */
export async function editJersey(id: string, raw: unknown, photos: string[]) {
  const { fields } = await parseJersey(raw);
  const jersey = await prisma.jersey.findUnique({ where: { id }, include: { images: true } });
  if (!jersey) throw new HttpError(404, "not_found");

  const images = await storePhotos(photos, jersey.images);
  await prisma.$transaction([
    prisma.jerseyImage.deleteMany({ where: { jerseyId: id } }),
    prisma.jersey.update({ where: { id }, data: { ...fields, images: { create: images } } }),
  ]);
  await destroyPhotos(jersey.images.filter((img) => !photos.includes(img.id)));
}

const updateJerseySchema = z.object({
  status: z.nativeEnum(JerseyStatus).optional(),
  hidden: z.boolean().optional(),
});

export async function updateJersey(id: string, raw: unknown) {
  const input = updateJerseySchema.parse(raw);
  const jersey = await prisma.jersey.findUnique({ where: { id } });
  if (!jersey) throw new HttpError(404, "not_found");
  return prisma.jersey.update({ where: { id }, data: input });
}

/** An expired order was never confirmed, so it isn't a sale to keep and doesn't stop a shirt from being deleted. */
export const inRealOrder = { order: { status: { not: "EXPIRED" } } } satisfies Prisma.OrderItemWhereInput;

export async function deleteJersey(id: string) {
  const orderCount = await prisma.orderItem.count({ where: { jerseyId: id, ...inRealOrder } });
  if (orderCount > 0) throw new HttpError(409, "has_orders");

  const jersey = await prisma.jersey.findUnique({ where: { id }, include: { images: true } });
  if (!jersey) throw new HttpError(404, "not_found");

  await prisma.$transaction([
    prisma.order.deleteMany({ where: { status: "EXPIRED", items: { some: { jerseyId: id } } } }),
    prisma.jersey.delete({ where: { id } }),
  ]);
  await destroyPhotos(jersey.images);
}
