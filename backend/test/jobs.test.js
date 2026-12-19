const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Job = require('../models/job');

let server, url, headers;
before(async () => {
  process.env.JWT_SECRET = require('node:crypto').randomUUID();
  headers = { Authorization: 'Bearer ' + jwt.sign({ id: 'reader' }, process.env.JWT_SECRET) };
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = 'http://127.0.0.1:' + server.address().port + '/api/jobs';
});
after(() => server.close());

function login(t) {
  t.mock.method(User, 'findById', id => ({ select: async () => ({ _id: id }) }));
}

test('requests without a session return 401', async () => {
  assert.equal((await fetch(url)).status, 401);
});

test('stats filter by the current user before grouping', async t => {
  login(t);
  const aggregate = t.mock.method(Job, 'aggregate', async () => []);
  assert.equal((await fetch(url + '/stats', { headers })).status, 200);
  assert.deepEqual(aggregate.mock.calls[0].arguments[0], [
    { $match: { user: 'reader' } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
});

test('edits require ownership and a missing match returns 404', async t => {
  login(t);
  const update = t.mock.method(Job, 'findOneAndUpdate', async () => null);
  const response = await fetch(url + '/one', {
    method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Applied', user: 'another', createdAt: 0 }),
  });
  assert.equal(response.status, 404);
  const [filter, changes, options] = update.mock.calls[0].arguments;
  assert.deepEqual(filter, { _id: 'one', user: 'reader' });
  assert.deepEqual(changes, { status: 'Applied' });
  assert.equal(options.runValidators, true);
});

test('a request without editable fields stops before the database', async t => {
  login(t);
  const update = t.mock.method(Job, 'findOneAndUpdate', async () => null);
  const response = await fetch(url + '/one', {
    method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: 'another', _id: 'two' }),
  });
  assert.equal(response.status, 400);
  assert.equal(update.mock.callCount(), 0);
});
