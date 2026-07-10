

function getEarnings(t, p, c, n) {
  let totalTime = 5 * t + 4 * p + 10 * c;
  if (totalTime > n) return -1;
  
  let earnings = 0;
  
  // Theatres (finished first)
  for (let j = 1; j <= t; j++) {
    earnings += (n - 5 * j) * 1500;
  }
  
  // Pubs (finished second)
  let timeAfterTheatres = 5 * t;
  for (let k = 1; k <= p; k++) {
    earnings += (n - timeAfterTheatres - 4 * k) * 1000;
  }
  
  // Commercial Parks (finished last)
  let timeAfterPubs = 5 * t + 4 * p;
  for (let m = 1; m <= c; m++) {
    earnings += (n - timeAfterPubs - 10 * m) * 2000;
  }
  
  return earnings;
}

function solveMaxProfit(n) {
  let maxEarnings = 0;
  let solutions = [];
  
  const maxT = Math.floor(n / 5);
  const maxP = Math.floor(n / 4);
  const maxC = Math.floor(n / 10);
  
  for (let t = 0; t <= maxT; t++) {
    for (let p = 0; p <= maxP; p++) {
      for (let c = 0; c <= maxC; c++) {
        const time = 5 * t + 4 * p + 10 * c;
        if (time <= n) {
          const earnings = getEarnings(t, p, c, n);
          if (earnings > maxEarnings) {
            maxEarnings = earnings;
            solutions = [{ T: t, P: p, C: c }];
          } else if (earnings === maxEarnings && earnings > 0) {
            solutions.push({ T: t, P: p, C: c });
          }
        }
      }
    }
  }
  
  if (maxEarnings === 0 && solutions.length === 0) {
    solutions = [{ T: 0, P: 0, C: 0 }];
  }
  
  return { maxEarnings, solutions };
}

// Validation Cases
const cases = [
  { n: 7, expectedEarnings: 3000, expectedSolutions: ['T: 1 P: 0 C: 0', 'T: 0 P: 1 C: 0'] },
  { n: 8, expectedEarnings: 4500, expectedSolutions: ['T: 1 P: 0 C: 0'] },
  { n: 13, expectedEarnings: 16500, expectedSolutions: ['T: 2 P: 0 C: 0'] }
];

console.log('--- Running Max Profit Algorithmic Tests ---');
let passed = 0;

cases.forEach((tc, idx) => {
  const result = solveMaxProfit(tc.n);
  const formattedSolutions = result.solutions.map(s => `T: ${s.T} P: ${s.P} C: ${s.C}`);
  
  const earningsMatch = result.maxEarnings === tc.expectedEarnings;
  const sortedResult = [...formattedSolutions].sort();
  const sortedExpected = [...tc.expectedSolutions].sort();
  const solutionsMatch = JSON.stringify(sortedResult) === JSON.stringify(sortedExpected);
  
  if (earningsMatch && solutionsMatch) {
    console.log(`[PASS] Case n=${tc.n}: Max Earnings = $${result.maxEarnings}`);
    console.log(`       Solutions: ${formattedSolutions.join(' | ')}`);
    passed++;
  } else {
    console.error(`[FAIL] Case n=${tc.n}:`);
    console.error(`       Expected: Earnings $${tc.expectedEarnings}, Solutions: ${tc.expectedSolutions.join(' | ')}`);
    console.error(`       Got:      Earnings $${result.maxEarnings}, Solutions: ${formattedSolutions.join(' | ')}`);
  }
});

console.log(`\nResults: ${passed}/${cases.length} passed.`);
if (passed === cases.length) {
  console.log('All profit solver tests passed successfully!');
  process.exit(0);
} else {
  console.log('Some profit solver tests failed.');
  process.exit(1);
}
