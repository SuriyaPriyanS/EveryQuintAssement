/**
 * Test runner for Trapping Rain Water algorithm.
 * Validates edge cases and standard examples.
 */

function computeWater(heights) {
  const n = heights.length;
  if (n === 0) return 0;
  const leftMax = new Array(n).fill(0);
  const rightMax = new Array(n).fill(0);
  
  leftMax[0] = heights[0];
  for (let i = 1; i < n; i++) {
    leftMax[i] = Math.max(leftMax[i - 1], heights[i]);
  }
  
  rightMax[n - 1] = heights[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    rightMax[i] = Math.max(rightMax[i + 1], heights[i]);
  }
  
  let total = 0;
  for (let i = 0; i < n; i++) {
    total += Math.max(0, Math.min(leftMax[i], rightMax[i]) - heights[i]);
  }
  return total;
}

const testCases = [
  { name: 'Standard Example Case', input: [0, 4, 0, 0, 0, 6, 0, 6, 4, 0], expected: 18 },
  { name: 'Classic LeetCode Case', input: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], expected: 6 },
  { name: 'U-shape', input: [4, 2, 0, 3, 2, 5], expected: 9 },
  { name: 'Empty Case', input: [], expected: 0 },
  { name: 'Single Column', input: [5], expected: 0 },
  { name: 'Flat Plain', input: [3, 3, 3, 3], expected: 0 },
  { name: 'Ascending Slopes', input: [1, 2, 3, 4, 5], expected: 0 },
  { name: 'Descending Slopes', input: [5, 4, 3, 2, 1], expected: 0 },
  { name: 'Valley Shape', input: [5, 4, 3, 2, 1, 2, 3, 4, 5], expected: 16 }
];

console.log('--- Running Water Tank Algorithmic Tests ---');
let passed = 0;
testCases.forEach((tc) => {
  const result = computeWater(tc.input);
  if (result === tc.expected) {
    console.log(`[PASS] ${tc.name}: Got ${result}`);
    passed++;
  } else {
    console.error(`[FAIL] ${tc.name}: Expected ${tc.expected}, but got ${result}`);
  }
});

console.log(`\nResults: ${passed}/${testCases.length} passed.`);
if (passed === testCases.length) {
  console.log('All tests completed successfully!');
  process.exit(0);
} else {
  console.log('Some tests failed.');
  process.exit(1);
}
