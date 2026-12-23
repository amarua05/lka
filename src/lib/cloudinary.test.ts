import assert from "node:assert/strict";
import { test } from "node:test";
import { v2 as cloudinary } from "cloudinary";
import { uploadJerseyImage } from "./cloudinary";

/** Stands in for Cloudinary: hangs up on the first `failures` tries. */
function fake(failures: number) {
  const seen = { tries: 0 };
  cloudinary.uploader.upload = (async () => {
    if (++seen.tries <= failures) throw { error: { message: "Request Timeout", http_code: 499 } };
    return { secure_url: "https://example.com/a.jpg", public_id: "a" };
  }) as never;
  return seen;
}

test("a photo upload that hangs is tried again, up to three times", async () => {
  const seen = fake(2);
  assert.deepEqual(await uploadJerseyImage("data:,"), { url: "https://example.com/a.jpg", publicId: "a" });
  assert.equal(seen.tries, 3);

  const down = fake(9);
  await assert.rejects(uploadJerseyImage("data:,"));
  assert.equal(down.tries, 3);
});
