export const stages = ["Wishlist", "Applied", "Assessment", "Interviewing", "Offered", "Rejected"];

export function filterJobs(jobs, search, stage) {
  const term = search.trim().toLowerCase();
  return jobs.filter(({ companyName, role, status }) =>
    (!stage || status === stage) &&
    [companyName, role].some(field => field.toLowerCase().includes(term))
  );
}

export function totals(jobs) {
  return stages.map(_id => ({ _id, count: jobs.filter(job => job.status === _id).length }));
}

// Each demo has its own short-lived data. No credentials or network requests.
export function createDemo() {
  let id = 0;
  const sample = [
    ["Northstar Labs", "Frontend Developer", "Interviewing"],
    ["Paper Kite", "React Intern", "Assessment"],
    ["Cedar Health", "Full-Stack Developer", "Applied"],
    ["Daylight", "Web Developer Intern", "Applied"],
    ["Pine Studio", "UI Engineer", "Wishlist"],
    ["Fieldwork", "Software Engineer", "Offered"],
  ];
  let jobs = sample.map(([companyName, role, status]) =>
    ({ _id: String(++id), companyName, role, status }));
  return {
    fetchJobs: async () => [...jobs],
    createJob: async data => {
      const job = { ...data, _id: String(++id) };
      jobs = [job, ...jobs];
      return job;
    },
    updateJob: async (key, { status }) => {
      const job = jobs.find(item => item._id === key);
      if (!job || !stages.includes(status)) throw new Error("Invalid application or stage");
      const updated = { ...job, status };
      jobs = jobs.map(item => item === job ? updated : item);
      return updated;
    },
    deleteJob: async key => { jobs = jobs.filter(item => item._id !== key); },
  };
}
