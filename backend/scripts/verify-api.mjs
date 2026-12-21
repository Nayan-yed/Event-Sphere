import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const backendEntry = path.resolve(repoRoot, 'backend/dist/server.js');
const localJsonStoreModule = path.resolve(
  repoRoot,
  'backend/dist/repositories/local/LocalJsonStore.js',
);

if (!fs.existsSync(backendEntry)) {
  console.error('Missing backend/dist/server.js. Run "npm run build" first.');
  process.exit(1);
}

const TEST_ORGANIZER_KEY = 'test-organizer-secret-key-2026';
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eventsphere-verify-'));
const tempDbPath = path.join(tempDir, 'eventsphere-test-db.json');
const tempUploadDir = path.join(tempDir, 'uploads');

function startServer({ port, organizerKey, dbPath, uploadDir }) {
  const env = {
    ...process.env,
    PORT: String(port),
    ORGANIZER_KEY: organizerKey,
    STORAGE_PROVIDER: 'local',
    FILE_STORAGE_PROVIDER: 'local',
    LOCAL_DB_PATH: dbPath,
    LOCAL_UPLOAD_DIR: uploadDir,
  };
  return spawn(process.execPath, [backendEntry], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function waitForHealth(baseUrl) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${baseUrl}/health`);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Server at ${baseUrl} did not become healthy in time`);
}

function makeMinimalPngBuffer() {
  // Valid 1x1 PNG with exact PNG magic signature
  return Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex',
  );
}

async function runVerification() {
  const port = 4098;
  const baseUrl = `http://127.0.0.1:${port}/api`;
  const orgHeaders = {
    'Content-Type': 'application/json',
    'x-organizer-key': TEST_ORGANIZER_KEY,
  };

  const proc = startServer({
    port,
    organizerKey: TEST_ORGANIZER_KEY,
    dbPath: tempDbPath,
    uploadDir: tempUploadDir,
  });

  try {
    // 1. Health endpoint
    const health = await waitForHealth(baseUrl);
    assert.strictEqual(health.status, 'ok');
    console.log('✓ 1. Health endpoint returned 200 ok');

    // 2. Public event listing
    const listRes = await fetch(`${baseUrl}/events`);
    assert.strictEqual(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(Array.isArray(listData.events) && listData.events.length >= 6);
    assert.ok(listData.events.every((e) => e.status === 'published'));
    console.log(`✓ 2. Public event listing returned ${listData.events.length} published events`);

    // 3. Unauthorized organizer operations return 401
    const unauthChecks = [
      fetch(`${baseUrl}/organizer/dashboard`),
      fetch(`${baseUrl}/organizer/dashboard`, { headers: { 'x-organizer-key': 'wrong-key' } }),
      fetch(`${baseUrl}/organizer/events/${listData.events[0].id}/attendees`),
      fetch(`${baseUrl}/events?status=all`),
      fetch(`${baseUrl}/events?status=draft`),
      fetch(`${baseUrl}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Unauthorized' }),
      }),
      fetch(`${baseUrl}/events/${listData.events[0].id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Unauthorized Update' }),
      }),
      fetch(`${baseUrl}/events/${listData.events[0].id}`, { method: 'DELETE' }),
      fetch(`${baseUrl}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: 'EVT-DEMO-1001' }),
      }),
      fetch(`${baseUrl}/uploads/poster`, { method: 'POST' }),
    ];
    const unauthResponses = await Promise.all(unauthChecks);
    for (const res of unauthResponses) {
      assert.strictEqual(res.status, 401, `Expected 401 for unauthorized request to ${res.url}`);
    }
    console.log('✓ 3. All unauthorized organizer operations returned HTTP 401');

    // 4. Authorized organizer operations (create, update, upload valid PNG)
    const createRes = await fetch(`${baseUrl}/events`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({
        title: 'Verification Summit',
        description: 'Isolated automated verification event for EventSphere.',
        category: 'Hackathon',
        date: '2027-05-15',
        time: '10:00 AM',
        venue: 'Test Auditorium',
        location: 'Remote',
        organizerName: 'QA Host',
        organizerEmail: 'qa@eventsphere.demo',
        capacity: 1,
        featured: false,
        status: 'published',
        tags: ['Verification'],
      }),
    });
    assert.strictEqual(createRes.status, 201);
    const { event: createdEvent } = await createRes.json();
    assert.ok(createdEvent.id);

    const updateRes = await fetch(`${baseUrl}/events/${createdEvent.id}`, {
      method: 'PUT',
      headers: orgHeaders,
      body: JSON.stringify({ venue: 'Updated Auditorium' }),
    });
    assert.strictEqual(updateRes.status, 200);
    const { event: updatedEvent } = await updateRes.json();
    assert.strictEqual(updatedEvent.venue, 'Updated Auditorium');

    const validPngForm = new FormData();
    validPngForm.append('poster', new Blob([makeMinimalPngBuffer()], { type: 'image/png' }), 'ok.png');
    const validUploadRes = await fetch(`${baseUrl}/uploads/poster`, {
      method: 'POST',
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
      body: validPngForm,
    });
    assert.strictEqual(validUploadRes.status, 201);
    const uploadData = await validUploadRes.json();
    assert.ok(uploadData.url.endsWith('.png'));
    console.log('✓ 4. Authorized organizer create, update, and valid PNG poster upload succeeded');

    // 5. Attendee registration
    const regRes = await fetch(`${baseUrl}/events/${createdEvent.id}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendeeName: 'Alice Tester',
        attendeeEmail: 'alice.tester@example.com',
      }),
    });
    assert.strictEqual(regRes.status, 201);
    const { registration } = await regRes.json();
    assert.ok(registration.id.startsWith('EVT-'));
    console.log('✓ 5. Attendee registration succeeded:', registration.id);

    // 6. Duplicate registration rejection WITHOUT disclosing existing ticket ID
    const dupRes = await fetch(`${baseUrl}/events/${createdEvent.id}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendeeName: 'Alice Tester',
        attendeeEmail: 'alice.tester@example.com',
      }),
    });
    assert.strictEqual(dupRes.status, 409);
    const dupBody = await dupRes.json();
    assert.ok(
      !JSON.stringify(dupBody).includes(registration.id),
      'Duplicate registration error must NOT disclose the existing registration ID',
    );
    console.log('✓ 6. Duplicate registration rejected (409) without disclosing ticket ID');

    // 7. Capacity protection
    const fullRes = await fetch(`${baseUrl}/events/${createdEvent.id}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendeeName: 'Bob Tester',
        attendeeEmail: 'bob.tester@example.com',
      }),
    });
    assert.strictEqual(fullRes.status, 409);
    console.log('✓ 7. Capacity/overbooking protection rejected excess registration (409)');

    // 8. Ticket lookup
    const ticketRes = await fetch(`${baseUrl}/registrations/${registration.id}`);
    assert.strictEqual(ticketRes.status, 200);
    const { registration: lookedUp } = await ticketRes.json();
    assert.strictEqual(lookedUp.id, registration.id);
    assert.strictEqual(lookedUp.checkedIn, false);
    console.log('✓ 8. Ticket lookup returned valid registration');

    // 9. Valid check-in
    const checkInRes = await fetch(`${baseUrl}/checkin`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({ registrationId: registration.id, eventId: createdEvent.id }),
    });
    assert.strictEqual(checkInRes.status, 200);
    const checkInData = await checkInRes.json();
    assert.strictEqual(checkInData.status, 'checked_in');
    console.log('✓ 9. Valid QR check-in succeeded (200)');

    // 10. Duplicate check-in rejection
    const dupCheckInRes = await fetch(`${baseUrl}/checkin`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({ registrationId: registration.id, eventId: createdEvent.id }),
    });
    assert.strictEqual(dupCheckInRes.status, 409);
    const dupCheckInData = await dupCheckInRes.json();
    assert.strictEqual(dupCheckInData.status, 'already_checked_in');
    console.log('✓ 10. Duplicate check-in rejected (409)');

    // 11. Invalid ticket rejection
    const invalidRes = await fetch(`${baseUrl}/checkin`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({ registrationId: 'EVT-FAKE-9999' }),
    });
    assert.strictEqual(invalidRes.status, 404);
    const invalidData = await invalidRes.json();
    assert.strictEqual(invalidData.status, 'invalid');
    console.log('✓ 11. Invalid ticket rejected (404)');

    // 12. Organizer dashboard data
    const dashRes = await fetch(`${baseUrl}/organizer/dashboard`, {
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
    });
    assert.strictEqual(dashRes.status, 200);
    const dash = await dashRes.json();
    assert.ok(dash.totalEvents >= 7);
    assert.ok(dash.totalCheckedIn >= 5);
    console.log('✓ 12. Organizer dashboard returned live stats');

    // 13. Draft-event privacy
    const draftCreateRes = await fetch(`${baseUrl}/events`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({
        title: 'Secret Draft Event',
        description: 'This draft event must not be visible publicly.',
        category: 'Corporate',
        date: '2027-06-01',
        time: '02:00 PM',
        venue: 'Private Room',
        location: 'Internal',
        organizerName: 'QA Host',
        organizerEmail: 'qa@eventsphere.demo',
        capacity: 25,
        featured: false,
        status: 'draft',
        tags: [],
      }),
    });
    assert.strictEqual(draftCreateRes.status, 201);
    const { event: draftEvent } = await draftCreateRes.json();

    const publicListAfterDraft = await (await fetch(`${baseUrl}/events`)).json();
    assert.ok(
      !publicListAfterDraft.events.some((e) => e.id === draftEvent.id),
      'Draft event must not appear in public listing',
    );

    const unauthDraftGet = await fetch(`${baseUrl}/events/${draftEvent.id}`);
    assert.strictEqual(unauthDraftGet.status, 404);

    const authDraftGet = await fetch(`${baseUrl}/events/${draftEvent.id}`, {
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
    });
    assert.strictEqual(authDraftGet.status, 200);

    const authAllList = await fetch(`${baseUrl}/events?status=all`, {
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
    });
    assert.strictEqual(authAllList.status, 200);
    const authAllData = await authAllList.json();
    assert.ok(authAllData.events.some((e) => e.id === draftEvent.id));
    console.log('✓ 13. Draft-event privacy enforced for public vs. organizer requests');

    // 14. Malformed JSON and invalid poster upload responses return HTTP 400
    const badJsonRes = await fetch(`${baseUrl}/events/${createdEvent.id}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"attendeeName": "Broken JSON"',
    });
    assert.strictEqual(badJsonRes.status, 400);
    const badJsonBody = await badJsonRes.json();
    assert.strictEqual(badJsonBody.code, 'INVALID_JSON');

    const fakeImageForm = new FormData();
    fakeImageForm.append(
      'poster',
      new Blob([Buffer.from('not a real png file at all!!')], { type: 'image/png' }),
      'spoofed.png',
    );
    const badUploadRes = await fetch(`${baseUrl}/uploads/poster`, {
      method: 'POST',
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
      body: fakeImageForm,
    });
    assert.strictEqual(badUploadRes.status, 400);
    const badUploadBody = await badUploadRes.json();
    assert.strictEqual(badUploadBody.code, 'INVALID_IMAGE_FILE');
    console.log('✓ 14. Malformed JSON (400) and spoofed image upload (400) rejected');

    // Delete created events via authorized organizer endpoint
    const del1 = await fetch(`${baseUrl}/events/${createdEvent.id}`, {
      method: 'DELETE',
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
    });
    const del2 = await fetch(`${baseUrl}/events/${draftEvent.id}`, {
      method: 'DELETE',
      headers: { 'x-organizer-key': TEST_ORGANIZER_KEY },
    });
    assert.strictEqual(del1.status, 200);
    assert.strictEqual(del2.status, 200);
    console.log('✓ 15. Authorized event deletion succeeded');
  } finally {
    proc.kill();
  }

  // 16. Verify fail-closed behavior when ORGANIZER_KEY is unset
  const noKeyPort = 4097;
  const noKeyBaseUrl = `http://127.0.0.1:${noKeyPort}/api`;
  const noKeyProc = startServer({
    port: noKeyPort,
    organizerKey: '',
    dbPath: tempDbPath,
    uploadDir: tempUploadDir,
  });
  try {
    await waitForHealth(noKeyBaseUrl);
    const res = await fetch(`${noKeyBaseUrl}/organizer/dashboard`, {
      headers: { 'x-organizer-key': '' },
    });
    assert.strictEqual(res.status, 401);
    console.log('✓ 16. Fail-closed verified: empty ORGANIZER_KEY rejects requests with 401');
  } finally {
    noKeyProc.kill();
  }

  // 17. Verify LocalJsonStore refuses to overwrite a corrupt existing DB file
  const corruptDbPath = path.join(tempDir, 'corrupt-db.json');
  const corruptContent = '{ "events": [ broken json ';
  fs.writeFileSync(corruptDbPath, corruptContent, 'utf-8');
  const { LocalJsonStore } = await import(pathToFileURL(localJsonStoreModule).href);
  let threw = false;
  try {
    new LocalJsonStore(corruptDbPath);
  } catch (err) {
    threw = err instanceof Error && err.message.includes('NOT overwritten');
  }
  assert.strictEqual(threw, true, 'Expected LocalJsonStore to throw on corrupt DB');
  assert.strictEqual(
    fs.readFileSync(corruptDbPath, 'utf-8'),
    corruptContent,
    'Corrupt DB file must remain untouched',
  );
  console.log('✓ 17. LocalJsonStore threw on corrupt DB and preserved original file');

  console.log('\nALL 17 VERIFICATION CHECKS PASSED!');
}

runVerification()
  .catch((err) => {
    console.error('\nVerification failed:', err);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
