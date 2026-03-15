const fs = require('fs');

async function post(path, payload) {
  const response = await fetch(`http://localhost:3000${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    data,
  };
}

function qaStrongMatchCount(candidates) {
  const keywords = ['qa', 'quality', 'test', 'testing', 'automation', 'sdet', 'selenium'];
  return (candidates || []).slice(0, 3).filter((candidate) => {
    const text = `${candidate.title || ''} ${candidate.name || ''}`.toLowerCase();
    return keywords.some((keyword) => text.includes(keyword));
  }).length;
}

function overlapCount(listA, listB) {
  const idsA = new Set((listA || []).map((item) => item.id));
  return (listB || []).filter((item) => idsA.has(item.id)).length;
}

async function run() {
  const runAt = new Date().toISOString();

  const ms31 = await post('/v1/search', {
    query: 'senior qa automation engineer selenium testng cucumber',
    topK: 3,
  });
  const ms31Strong = qaStrongMatchCount(ms31.data.candidates);
  const ms31Pass = ms31.status === 200 && ms31Strong >= 2;

  const ms32A = await post('/v1/search', {
    query: 'qa automation engineer selenium',
    topK: 5,
  });
  const ms32B = await post('/v1/search', {
    query: 'software test engineer web automation',
    topK: 5,
  });
  const ms32Overlap = overlapCount(ms32A.data.candidates, ms32B.data.candidates);
  const ms32Pass = ms32A.status === 200 && ms32B.status === 200 && ms32Overlap >= 2;

  const ms33 = await post('/v1/search', {
    query: 'api automation tester postman rest assured',
    topK: 3,
    forceRerankFailure: true,
  });
  const ms33Pass =
    ms33.status === 200 &&
    ms33.data?.degraded === true &&
    Array.isArray(ms33.data?.fallbacks) &&
    ms33.data.fallbacks.includes('rerank') &&
    ms33.data?.componentStatus?.rerank === 'failed';

  const output = {
    runAt,
    scenarios: {
      MS3_1_top_fit: {
        pass: ms31Pass,
        status: ms31.status,
        strongMatchCountTop3: ms31Strong,
        requestId: ms31.headers['x-request-id'] || null,
      },
      MS3_2_synonym_recall: {
        pass: ms32Pass,
        statusA: ms32A.status,
        statusB: ms32B.status,
        overlapTop5: ms32Overlap,
        requestIdA: ms32A.headers['x-request-id'] || null,
        requestIdB: ms32B.headers['x-request-id'] || null,
      },
      MS3_3_fallback_resilience: {
        pass: ms33Pass,
        status: ms33.status,
        degraded: ms33.data?.degraded,
        fallbacks: ms33.data?.fallbacks,
        componentStatus: ms33.data?.componentStatus,
        requestId: ms33.headers['x-request-id'] || null,
      },
    },
  };

  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync('reports/sprint3-ui-manual-smoke.json', `${JSON.stringify(output, null, 2)}\n`);
  console.log(JSON.stringify(output, null, 2));
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
