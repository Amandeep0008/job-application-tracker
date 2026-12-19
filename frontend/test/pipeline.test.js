import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterJobs, createDemo, totals } from '../src/pipeline.js';

test('company and role search combines with stage and ignores case and surrounding spaces', async () => {
  const jobs = await createDemo().fetchJobs();
  assert.equal(filterJobs(jobs, '  kite ', 'Assessment').length, 1);
  assert.equal(filterJobs(jobs, 'REACT', 'Applied').length, 0);
  assert.equal(filterJobs(jobs, 'REACT', '').length, 1);
  assert.equal(filterJobs(jobs, '', '').length, jobs.length);
});

test('each preview starts fresh and shows all stages including zero counts', async () => {
  const demo = createDemo();
  const job = await demo.createJob({ companyName: 'Example', role: 'Developer', status: 'Applied' });
  const count = async () => totals(await demo.fetchJobs()).find(x => x._id === 'Rejected').count;
  assert.equal(await count(), 0);
  await demo.updateJob(job._id, { status: 'Rejected' });
  assert.equal(await count(), 1);
  assert.equal((await createDemo().fetchJobs()).length, 6);
  await demo.deleteJob(job._id);
  assert.equal(await count(), 0);
});
