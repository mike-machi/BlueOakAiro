import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import {
  createPreviewSeed,
  createMemoryRepository,
  disconnectedUploadService,
  DisconnectedError,
  LEGACY_KEYS,
} from "../src/admin/data/preview-service";
import {
  safeContentUrl,
  validDate,
  fiscalYear,
  validatePdf,
} from "../src/admin/data/validation";
import { staffData } from "../src/data/staff";
const baseline = JSON.stringify(staffData);

test("all four committees and real date-only meetings seed without mutation", () => {
  const seed = createPreviewSeed();
  assert.deepEqual(seed.data.committees.map((c) => c.id).sort(), [
    "bocc",
    "bofac",
    "bofc",
    "bopc",
  ]);
  assert.ok(seed.data.staff.length > 0);
  assert.ok(seed.data.announcements.length > 0);
  assert.ok(seed.data.meetings.every((m) => validDate(m.date)));
  assert.ok(seed.data.meetings.every((m) => m.status === "published"));
  assert.ok(
    seed.data.meetings.some(
      (m) => m.documents.filter((d) => d.type === "packet").length > 1,
    ),
    "historical packet parts preserved",
  );
  assert.equal(JSON.stringify(staffData), baseline);
  assert.equal(
    new Set(seed.data.meetings.map((m) => m.id)).size,
    seed.data.meetings.length,
  );
  const docs = seed.data.meetings.flatMap((m) => m.documents);
  assert.equal(new Set(docs.map((d) => d.id)).size, docs.length);
  assert.equal(seed.warnings.length, 0);
});
test("valid old staff drafts are imported, original bytes are recoverable, storage is read-only", () => {
  const raw = JSON.stringify([
    {
      id: "office",
      name: "Office",
      members: [{ name: "Jane Doe", title: "Coordinator", phoneExt: "12" }],
    },
  ]);
  let reads = 0;
  const store = {
    getItem: (key: string) => {
      reads++;
      return key === "admin_staff_data" ? raw : null;
    },
    setItem: () => {
      throw Error("must never write");
    },
    removeItem: () => {
      throw Error("must never delete");
    },
  };
  const seed = createPreviewSeed(store);
  assert.equal(reads, 3);
  assert.equal(seed.data.staff.length, 1);
  assert.equal(seed.data.staff[0].status, "draft");
  assert.equal(seed.data.staff[0].phoneExt, "12");
  assert.equal(seed.recovery[0].raw, raw);
  assert.equal(seed.recovery[0].key, "admin_staff_data");
});
test("malformed and wrong-shaped originals are preserved, not discarded", () => {
  for (const raw of [
    "{ broken JSON",
    JSON.stringify([
      {
        id: "bad",
        name: "Bad",
        members: [{ name: "Name", title: "Title", email: { unsafe: true } }],
      },
    ]),
  ]) {
    const seed = createPreviewSeed({
      getItem: (key) => (key === "admin_staff_data" ? raw : null),
    });
    assert.equal(seed.recovery[0].raw, raw);
    assert.ok(seed.warnings.length > 0);
    assert.equal(seed.data.staff.length, createPreviewSeed().data.staff.length);
  }
});
test("inaccessible storage reports warnings and falls back safely", () => {
  const seed = createPreviewSeed({
    getItem: () => {
      throw Error("blocked");
    },
  });
  assert.equal(seed.warnings.length, 3);
  assert.ok(seed.data.staff.length > 0);
});
test("empty old draft arrays are honored rather than resurrecting deleted records", () => {
  const seed = createPreviewSeed({
    getItem: (key) =>
      key === "admin_staff_data" || key === "admin_announcements_data"
        ? "[]"
        : null,
  });
  assert.equal(seed.data.staff.length, 0);
  assert.equal(seed.data.announcements.length, 0);
  assert.equal(seed.recovery.length, 2);
});
test("legacy meeting links are preserved and marked draft; invalid dates are warned", () => {
  const raw = JSON.stringify([
    {
      abbrev: "BOCC",
      name: "Council",
      meetings: [
        {
          date: "September 15, 2026",
          packetUrl: "/docs/original.pdf",
          note: "Special",
        },
        { date: "not a date" },
      ],
    },
  ]);
  const seed = createPreviewSeed({
    getItem: (key) => (key === "admin_meetings_data" ? raw : null),
  });
  const meeting = seed.data.meetings.find((m) => m.note === "Special");
  assert.ok(meeting);
  assert.equal(meeting.date, "2026-09-15");
  assert.equal(meeting.status, "draft");
  assert.equal(meeting.documents[0].url, "/docs/original.pdf");
  assert.ok(seed.warnings.length > 0);
  assert.equal(seed.recovery[0].raw, raw);
});
test("memory repository clones, saves draft, archives, and refuses publishing", async () => {
  const initial = createPreviewSeed().data.announcements;
  const repo = createMemoryRepository(initial);
  const records = await repo.list();
  const original = records[0].title;
  records[0].title = "mutated outside";
  assert.equal((await repo.get(records[0].id))?.title, original);
  const saved = await repo.saveDraft({ ...records[0], title: "New preview" });
  assert.equal(saved.status, "draft");
  assert.ok(saved.updated_at);
  assert.equal((await repo.archive(saved.id)).status, "archived");
  await assert.rejects(() => repo.publish(saved.id), DisconnectedError);
  await assert.rejects(() => repo.archive("missing"), /Record not found/);
  assert.equal(initial[0].title, original);
});
test("upload adapter rejects rather than reporting success", async () => {
  await assert.rejects(
    () =>
      disconnectedUploadService.requestUpload({
        meeting_id: "test",
        document_type: "packet",
        filename: "packet.pdf",
        size_bytes: 30 * 1024 * 1024,
        content_type: "application/pdf",
      }),
    DisconnectedError,
  );
});
test("URL validation rejects executable, protocol-relative, credential and backslash links", () => {
  for (const value of [
    "javascript:alert(1)",
    "data:text/html,x",
    "//outside.example/pdf",
    "/\\outside.example",
    "https://name:password@example.org/a.pdf",
    "http://example.org/a.pdf",
  ])
    assert.equal(safeContentUrl(value), false, value);
  for (const value of [
    "",
    "/docs/test.pdf",
    "https://example.org/file.pdf?part=1",
  ])
    assert.equal(safeContentUrl(value), true, value);
});
test("dates are strict and fiscal years respect July boundary", () => {
  assert.equal(validDate("2026-02-30"), false);
  assert.equal(validDate("2026-13-01"), false);
  assert.equal(validDate("2028-02-29"), true);
  assert.equal(validDate("July 2026"), false);
  assert.equal(fiscalYear("2026-06-30"), "2025–2026");
  assert.equal(fiscalYear("2026-07-01"), "2026–2027");
});
test("PDF metadata accepts expected 30 MB file and rejects wrong type, empty and oversize", () => {
  assert.equal(
    validatePdf({
      name: "packet.pdf",
      type: "application/pdf",
      size: 30 * 1024 * 1024,
    }),
    null,
  );
  assert.equal(
    validatePdf({ name: "packet.pdf", type: "", size: 50 * 1024 * 1024 }),
    null,
  );
  for (const file of [
    { name: "script.exe", type: "application/pdf", size: 100 },
    { name: "empty.pdf", type: "application/pdf", size: 0 },
    { name: "large.pdf", type: "application/pdf", size: 50 * 1024 * 1024 + 1 },
    { name: "fake.pdf", type: "text/html", size: 100 },
  ])
    assert.ok(validatePdf(file));
});
test("admin source contains no browser storage writes, direct provider clients, or file-byte reads", () => {
  function files(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
    );
  }
  const source = files("src/admin")
    .filter((p) => /\.(ts|tsx)$/.test(p))
    .map((p) => readFileSync(p, "utf8"))
    .join("\n");
  assert.doesNotMatch(source, /localStorage\.(setItem|removeItem|clear)\s*\(/);
  assert.doesNotMatch(
    source,
    /\bfetch\s*\(|createClient\s*\(|@supabase\/supabase-js|FileReader|\.arrayBuffer\s*\(/,
  );
  assert.equal(
    existsSync("src/db/schema.ts"),
    false,
    "no database schema created",
  );
  assert.equal(LEGACY_KEYS.length, 3);
});
