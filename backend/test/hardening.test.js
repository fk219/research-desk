import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'research-desk-hardening-secret';
process.env.MONGOMS_STARTUP_TIMEOUT = '120000';
process.env.GROQ_API_KEY = 'test-groq-key';
process.env.TAVILY_API_KEY = 'test-tavily-key';
process.env.MISTRAL_API_KEY = 'test-mistral-key';
process.env.BACKEND_URL = 'http://localhost:3000';
process.env.FRONTEND_URL = 'http://localhost:5173';

const { app } = await import('../src/app.js');
const { userModel } = await import('../src/models/user.model.js');
const { chatModel } = await import('../src/models/chat.model.js');
const { messageModel } = await import('../src/models/message.model.js');
const { libraryDocumentModel, ingestionJobModel } = await import('../src/models/library.model.js');
const { claimNextJob, startIngestionWorker, stopIngestionWorker } = await import('../src/services/ingestion.service.js');

let mongod;
let owner;
let ownerToken;
let otherToken;

const tokenFor = (user) =>
  jwt.sign({ id: user._id.toString(), tokenVersion: user.tokenVersion ?? 0 }, process.env.JWT_SECRET);

const cookieFor = (token) => `token=${token}`;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri('researchdesk_hardening_test'));

  owner = await userModel.create({
    username: 'hardening-owner',
    email: 'hardening-owner@example.com',
    password: 'password123',
    verified: true
  });
  const other = await userModel.create({
    username: 'hardening-other',
    email: 'hardening-other@example.com',
    password: 'password123',
    verified: true
  });
  ownerToken = tokenFor(owner);
  otherToken = tokenFor(other);
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('registration rejects malformed fields and reserved demo identity', async () => {
  const malformed = await request(app)
    .post('/api/auth/register')
    .send({ username: 'x', email: 'nope', password: '123' });
  assert.equal(malformed.status, 400);

  const reserved = await request(app)
    .post('/api/auth/register')
    .send({ username: 'demo_researcher', email: 'new@example.com', password: 'password123' });
  assert.equal(reserved.status, 400);
});

test('verification handles missing, invalid, valid, and already-used tokens', async () => {
  const missing = await request(app).get('/api/auth/verify-email');
  assert.equal(missing.status, 400);

  const invalid = await request(app).get('/api/auth/verify-email?token=nope');
  assert.equal(invalid.status, 400);

  const fresh = await userModel.create({
    username: 'verify-me',
    email: 'verify-me@example.com',
    password: 'password123',
    verified: false
  });
  const token = jwt.sign({ email: fresh.email }, process.env.JWT_SECRET);

  const verified = await request(app).get(`/api/auth/verify-email?token=${token}`);
  assert.equal(verified.status, 200);
  assert.match(verified.text, /Email Verified Successfully/);

  const again = await request(app).get(`/api/auth/verify-email?token=${token}`);
  assert.equal(again.status, 200);
  assert.match(again.text, /Email Already Verified/);
});

test('login rejects unknown users, bad passwords, and unverified accounts', async () => {
  const unknown = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nobody@example.com', password: 'password123' });
  assert.equal(unknown.status, 401);

  const badPassword = await request(app)
    .post('/api/auth/login')
    .send({ email: owner.email, password: 'wrong-password' });
  assert.equal(badPassword.status, 401);

  await userModel.create({
    username: 'unverified-login',
    email: 'unverified-login@example.com',
    password: 'password123',
    verified: false
  });
  const unverified = await request(app)
    .post('/api/auth/login')
    .send({ email: 'unverified-login@example.com', password: 'password123' });
  assert.equal(unverified.status, 400);
});

test('session, quota, and demo endpoints require and accept auth correctly', async () => {
  assert.equal((await request(app).get('/api/auth/get-me')).status, 401);
  const me = await request(app).get('/api/auth/get-me').set('Cookie', cookieFor(ownerToken));
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, owner.email);

  const quota = await request(app).get('/api/auth/quota').set('Cookie', cookieFor(ownerToken));
  assert.equal(quota.status, 200);
  assert.equal(typeof quota.body.quota.remaining, 'number');

  const demo = await request(app).post('/api/auth/demo');
  assert.equal(demo.status, 200);
  assert.equal(demo.body.demo, true);
});

test('logout revokes the presented token', async () => {
  const user = await userModel.create({
    username: 'logout-user',
    email: 'logout-user@example.com',
    password: 'password123',
    verified: true
  });
  const token = tokenFor(user);

  const logout = await request(app)
    .post('/api/auth/logout')
    .set('Cookie', cookieFor(token));
  assert.equal(logout.status, 200);

  const after = await request(app).get('/api/auth/get-me').set('Cookie', cookieFor(token));
  assert.equal(after.status, 401);
});

test('password changes validate the old password and revoke sessions', async () => {
  const user = await userModel.create({
    username: 'password-user',
    email: 'password-user@example.com',
    password: 'password123',
    verified: true
  });
  const token = tokenFor(user);

  const missing = await request(app)
    .patch('/api/auth/password')
    .set('Cookie', cookieFor(token))
    .send({ currentPassword: '', newPassword: 'newpassword123' });
  assert.equal(missing.status, 400);

  const short = await request(app)
    .patch('/api/auth/password')
    .set('Cookie', cookieFor(token))
    .send({ currentPassword: 'password123', newPassword: 'short' });
  assert.equal(short.status, 400);

  const wrong = await request(app)
    .patch('/api/auth/password')
    .set('Cookie', cookieFor(token))
    .send({ currentPassword: 'wrong-password', newPassword: 'newpassword123' });
  assert.equal(wrong.status, 401);

  const changed = await request(app)
    .patch('/api/auth/password')
    .set('Cookie', cookieFor(token))
    .send({ currentPassword: 'password123', newPassword: 'newpassword123' });
  assert.equal(changed.status, 200);

  const stale = await request(app).get('/api/auth/get-me').set('Cookie', cookieFor(token));
  assert.equal(stale.status, 401);
});

test('account export and deletion require the current password', async () => {
  const user = await userModel.create({
    username: 'export-user',
    email: 'export-user@example.com',
    password: 'password123',
    verified: true
  });
  const token = tokenFor(user);

  const exported = await request(app).get('/api/auth/export').set('Cookie', cookieFor(token));
  assert.equal(exported.status, 200);
  assert.match(exported.text, /export-user/);

  const wrong = await request(app)
    .delete('/api/auth/account')
    .set('Cookie', cookieFor(token))
    .send({ password: 'wrong-password' });
  assert.equal(wrong.status, 401);

  const removed = await request(app)
    .delete('/api/auth/account')
    .set('Cookie', cookieFor(token))
    .send({ password: 'password123' });
  assert.equal(removed.status, 200);
  assert.equal(await userModel.findById(user._id), null);
});

test('chat update validates payloads and scopes updates to the owner', async () => {
  const chat = await chatModel.create({ user: owner._id, title: 'Original' });

  const empty = await request(app)
    .patch(`/api/chats/${chat._id}`)
    .set('Cookie', cookieFor(ownerToken))
    .send({});
  assert.equal(empty.status, 400);

  const badTitle = await request(app)
    .patch(`/api/chats/${chat._id}`)
    .set('Cookie', cookieFor(ownerToken))
    .send({ title: '   ' });
  assert.equal(badTitle.status, 400);

  const badPin = await request(app)
    .patch(`/api/chats/${chat._id}`)
    .set('Cookie', cookieFor(ownerToken))
    .send({ pinned: 'yes' });
  assert.equal(badPin.status, 400);

  const updated = await request(app)
    .patch(`/api/chats/${chat._id}`)
    .set('Cookie', cookieFor(ownerToken))
    .send({ title: 'Renamed', pinned: true });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.chat.title, 'Renamed');

  const other = await request(app)
    .patch(`/api/chats/${chat._id}`)
    .set('Cookie', cookieFor(otherToken))
    .send({ title: 'Stolen' });
  assert.equal(other.status, 404);
});

test('chat messages and deletion are owner-scoped', async () => {
  const chat = await chatModel.create({ user: owner._id, title: 'Thread' });
  await messageModel.create({ chat: chat._id, role: 'user', content: 'Question' });
  await messageModel.create({
    chat: chat._id,
    role: 'ai',
    content: 'Answer',
    sources: [{ title: 'Source', url: 'https://example.com', snippet: 'Snippet' }]
  });

  const messages = await request(app)
    .get(`/api/chats/${chat._id}/messages`)
    .set('Cookie', cookieFor(ownerToken));
  assert.equal(messages.status, 200);
  assert.equal(messages.body.messages.length, 2);

  const other = await request(app)
    .get(`/api/chats/${chat._id}/messages`)
    .set('Cookie', cookieFor(otherToken));
  assert.equal(other.status, 404);

  const otherDelete = await request(app)
    .delete(`/api/chats/delete/${chat._id}`)
    .set('Cookie', cookieFor(otherToken));
  assert.equal(otherDelete.status, 404);

  const removed = await request(app)
    .delete(`/api/chats/delete/${chat._id}`)
    .set('Cookie', cookieFor(ownerToken));
  assert.equal(removed.status, 200);
  assert.equal(await messageModel.countDocuments({ chat: chat._id }), 0);
});

test('sharing toggles on and off and the public report only exists when shared', async () => {
  const chat = await chatModel.create({ user: owner._id, title: 'Shared thread' });
  await messageModel.create({ chat: chat._id, role: 'user', content: 'Share me' });

  const on = await request(app)
    .post(`/api/chats/${chat._id}/share`)
    .set('Cookie', cookieFor(ownerToken));
  assert.equal(on.status, 200);
  assert.equal(on.body.shared, true);
  assert.ok(on.body.shareId);

  const publicReport = await request(app).get(`/api/public/chats/${on.body.shareId}`);
  assert.equal(publicReport.status, 200);
  assert.equal(publicReport.body.thread.title, 'Shared thread');

  const off = await request(app)
    .post(`/api/chats/${chat._id}/share`)
    .set('Cookie', cookieFor(ownerToken));
  assert.equal(off.status, 200);
  assert.equal(off.body.shared, false);
  assert.equal((await request(app).get(`/api/public/chats/${on.body.shareId}`)).status, 404);
});

test('library document reads, reingest, and job lookup validate ownership', async () => {
  const document = await libraryDocumentModel.create({
    user: owner._id,
    title: 'Owned document',
    content: 'A document with enough text to be indexed by the library service.',
    kind: 'text',
    status: 'ready'
  });
  const job = await ingestionJobModel.create({
    user: owner._id,
    document: document._id,
    status: 'ready'
  });

  assert.equal(
    (await request(app).get(`/api/library/documents/${document._id}`).set('Cookie', cookieFor(otherToken))).status,
    404
  );
  assert.equal(
    (await request(app).get(`/api/library/jobs/${job._id}`).set('Cookie', cookieFor(otherToken))).status,
    404
  );
  assert.equal(
    (await request(app).post(`/api/library/documents/${document._id}/reingest`).set('Cookie', cookieFor(otherToken))).status,
    404
  );

  const reingest = await request(app)
    .post(`/api/library/documents/${document._id}/reingest`)
    .set('Cookie', cookieFor(ownerToken));
  assert.equal(reingest.status, 202);
  assert.equal(reingest.body.document.status, 'queued');

  assert.equal((await request(app).get('/api/library/documents/not-an-id').set('Cookie', cookieFor(ownerToken))).status, 404);
});

test('library ingestion claims are atomic across workers', async () => {
  // The API tests before this one start the background worker through
  // enqueueDocument. Pause it so this test owns both queued rows.
  await stopIngestionWorker()
  const first = await libraryDocumentModel.create({
    user: owner._id,
    title: 'Claim one',
    content: 'First document for the atomic claim test.',
    status: 'queued'
  });
  const second = await libraryDocumentModel.create({
    user: owner._id,
    title: 'Claim two',
    content: 'Second document for the atomic claim test.',
    status: 'queued'
  });
  await ingestionJobModel.create([
    { user: owner._id, document: first._id, status: 'queued' },
    { user: owner._id, document: second._id, status: 'queued' }
  ]);

  const claims = await Promise.all([claimNextJob(), claimNextJob()]);
  const ids = claims.filter(Boolean).map((job) => String(job._id));
  assert.equal(ids.length, 2);
  assert.equal(new Set(ids).size, 2);
  startIngestionWorker();
});

test('library document creation validates title, content, and kind boundaries', async () => {
  const cookie = cookieFor(ownerToken);
  const cases = [
    { title: '', content: 'A long enough document body for validation.' },
    { title: 'Title', content: 'short' },
    { title: 'Title', content: 'x'.repeat(200_001) },
    { title: 'Title', content: 'A long enough document body.', kind: 'pdf' }
  ];

  for (const payload of cases) {
    const response = await request(app)
      .post('/api/library/documents')
      .set('Cookie', cookie)
      .send(payload);
    assert.ok([400, 413].includes(response.status), `expected 400/413, got ${response.status}`);
  }

  const emptySearch = await request(app).get('/api/library/search').set('Cookie', cookie);
  assert.equal(emptySearch.status, 400);
});

test('chat lists include pinned threads and reject malformed ids', async () => {
  await chatModel.create({ user: owner._id, title: 'Older', pinned: false });
  const pinned = await chatModel.create({ user: owner._id, title: 'Pinned', pinned: true });

  const list = await request(app).get('/api/chats').set('Cookie', cookieFor(ownerToken));
  assert.equal(list.status, 200);
  assert.equal(list.body.chats[0].title, 'Pinned');
  assert.equal(list.body.chats[0]._id, String(pinned._id));

  assert.equal(
    (await request(app).get('/api/chats/not-an-id/messages').set('Cookie', cookieFor(ownerToken))).status,
    404
  );
  assert.equal(
    (await request(app).patch('/api/chats/not-an-id').set('Cookie', cookieFor(ownerToken)).send({ pinned: true })).status,
    404
  );
  assert.equal(
    (await request(app).delete('/api/chats/delete/not-an-id').set('Cookie', cookieFor(ownerToken))).status,
    404
  );
});

test('account routes reject missing and stale sessions', async () => {
  assert.equal((await request(app).get('/api/auth/export')).status, 401);
  assert.equal((await request(app).patch('/api/auth/password').send({ currentPassword: 'a', newPassword: 'password123' })).status, 401);
  assert.equal((await request(app).delete('/api/auth/account').send({ password: 'password123' })).status, 401);

  const user = await userModel.create({
    username: 'stale-session',
    email: 'stale-session@example.com',
    password: 'password123',
    verified: true,
    tokenVersion: 3
  });
  const stale = jwt.sign({ id: user._id.toString(), tokenVersion: 1 }, process.env.JWT_SECRET);
  assert.equal((await request(app).get('/api/auth/get-me').set('Cookie', cookieFor(stale))).status, 401);
});

test('chat endpoints require a signed-in user', async () => {
  assert.equal((await request(app).get('/api/chats')).status, 401);
  assert.equal((await request(app).get('/api/chats/000000000000000000000000/messages')).status, 401);
  assert.equal((await request(app).post('/api/chats/000000000000000000000000/share')).status, 401);
});

test('public share lookups reject short and unknown ids', async () => {
  assert.equal((await request(app).get('/api/public/chats/short')).status, 404);
  assert.equal((await request(app).get('/api/public/chats/unknown-share-id-123')).status, 404);
  assert.equal((await request(app).get('/api/public/library/short')).status, 404);
  assert.equal((await request(app).get('/api/public/library/unknown-share-id-123')).status, 404);
});
