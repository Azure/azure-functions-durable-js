import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";

const origin = process.env.FUNCTIONS_TEST_ORIGIN ?? "http://127.0.0.1:7071";

for (const transport of ["rpc", "webhook"]) {
    for (const [label, suffix] of [
        ["a key with a space", "room x"],
        ["a key with Unicode, plus signs, and percent text", "caf\u00e9+%20"],
        // Triple encoding alone expands these characters beyond an 8 KiB request line.
        ["a long Unicode key", "\u754c".repeat(400)],
    ]) {
        test(`${transport}: round-trips ${label}`, { timeout: 30_000 }, async ({ signal }) => {
            const key = `${randomUUID()}-${suffix}`;
            const url = new URL("/api/entityUrlRoundTrip", origin);
            url.search = new URLSearchParams({ key, transport }).toString();

            const result = await fetch(url, { method: "POST", signal });
            assert.equal(result.status, 202, "The host did not accept the signal");

            for (;;) {
                const state = await fetch(url, { signal });
                if (state.status !== 404) {
                    assert.equal(state.status, 200, "The host could not read the entity state");
                    assert.equal(await state.json(), key);
                    break;
                }
                await setTimeout(250, undefined, { signal });
            }
        });
    }
}
