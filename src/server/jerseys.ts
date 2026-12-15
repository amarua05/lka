import { z } from "zod";
import { Kit, Version, Size, Condition, JerseyStatus } from "@prisma/client";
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

export const createJerseySchema = z.object({
  teamId: z.coerce.number().int(),
  season: z.string().trim().min(1).max(20),
  kit: z.nativeEnum(Kit),
  version: z.nativeEnum(Version),
  size: z.nativeEnum(Size),
  condition: z.nativeEnum(Condition),
  priceCents: z.coerce.number().int().positive(),
  playerName: z.string().trim().max(14).optional(),
  playerNumber: z.string().trim().max(2).optional(),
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

export async function createJersey(raw: unknown, imageDataUris: string[]) {
  const input = createJerseySchema.parse(raw);
  const team = await prisma.team.findUnique({ where: { id: input.teamId } });
  if (!team) throw new HttpError(400, "team");

  const seasonStart = deriveSeasonStart(input.season);
  const slug = await uniqueSlug(`${team.slug}-${slugify(input.season)}-${input.kit.toLowerCase()}`);

  // Upload before writing anything to the DB: if a photo upload fails, nothing is
  // half-created (a partial DB write with a guessed-wrong slug is worse than a retry).
  const uploaded = await Promise.all(imageDataUris.map((uri) => uploadJerseyImage(uri)));

  return prisma.jersey.create({
    data: {
      slug,
      teamId: team.id,
      season: input.season,
      seasonStart,
      kit: input.kit,
      version: input.version,
      size: input.size,
      condition: input.condition,
      priceCents: input.priceCents,
      playerName: input.playerName || null,
      playerNumber: input.playerNumber || null,
      images: { create: uploaded.map((img, position) => ({ url: img.url, publicId: img.publicId, position })) },
    },
  });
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

export async function deleteJersey(id: string) {
  const orderCount = await prisma.orderItem.count({ where: { jerseyId: id } });
  if (orderCount > 0) throw new HttpError(409, "has_orders");

  const jersey = await prisma.jersey.findUnique({ where: { id }, include: { images: true } });
  if (!jersey) throw new HttpError(404, "not_found");

  await prisma.jersey.delete({ where: { id } });

  const results = await Promise.allSettled(jersey.images.map((img) => destroyImage(img.publicId)));
  for (const r of results) if (r.status === "rejected") console.error("cloudinary destroy failed", r.reason);
}
