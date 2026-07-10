 

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const arrayInput = document.getElementById('array-input');
  const applyBtn = document.getElementById('apply-btn');
  const randomBtn = document.getElementById('random-btn');
  const visualizerSvg = document.getElementById('visualizer-svg');
  const tooltip = document.getElementById('tooltip');
  
  const stepPrevBtn = document.getElementById('step-prev-btn');
  const playBtn = document.getElementById('play-btn');
  const playIcon = document.getElementById('play-icon');
  const stepNextBtn = document.getElementById('step-next-btn');
  const resetStepperBtn = document.getElementById('reset-stepper-btn');
  
  const stepperStatusPanel = document.getElementById('stepper-status-panel');
  const stepperProgressFill = document.getElementById('stepper-progress-fill');
  const stepperStepDesc = document.getElementById('stepper-step-desc');
  const speedSlider = document.getElementById('speed-slider');
  
  const statWater = document.getElementById('stat-water');
  const statBlocks = document.getElementById('stat-blocks');
  const statHeight = document.getElementById('stat-height');
  
  const traceVars = document.getElementById('trace-vars');
  const traceText = document.getElementById('trace-text');
  const stepByStepBox = document.getElementById('step-by-step-box');
  
  const traceI = document.getElementById('trace-i');
  const traceHeight = document.getElementById('trace-height');
  const traceLmax = document.getElementById('trace-lmax');
  const traceRmax = document.getElementById('trace-rmax');
  const traceWater = document.getElementById('trace-water');
  
  const presetButtons = document.querySelectorAll('[data-preset]');
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  // --- Constants for Rendering ---
  const SVG_WIDTH = 800;
  const SVG_HEIGHT = 320;
  const PADDING_TOP = 40;
  const PADDING_BOTTOM = 40;
  const PADDING_LEFT = 30;
  const PADDING_RIGHT = 30;
  
  const MAX_LOGICAL_HEIGHT = 10; // Grid max height for mouse drawing

  // --- State Variables ---
  let blockHeights = [0, 4, 0, 0, 0, 6, 0, 6, 4, 0];
  let calculatedData = null;
  
  // Stepper State
  let steps = [];
  let currentStepIndex = -1;
  let isPlaying = false;
  let playInterval = null;
  let stepperSpeed = 700; // ms

  // Drawing State
  let isDragging = false;

  // --- Init ---
  initGradients();
  loadHeights(blockHeights);
  initEventListeners();
  syntaxHighlightSnippets();

  // --- Core Algorithm Functions ---
  
  /**
   * Computes the trapping rain water DP arrays and total volume.
   */
  function computeWater(heights) {
    const n = heights.length;
    if (n === 0) {
      return {
        leftMax: [],
        rightMax: [],
        water: [],
        total: 0
      };
    }
    
    const leftMax = new Array(n).fill(0);
    const rightMax = new Array(n).fill(0);
    const water = new Array(n).fill(0);
    
    // Left Max
    leftMax[0] = heights[0];
    for (let i = 1; i < n; i++) {
      leftMax[i] = Math.max(leftMax[i - 1], heights[i]);
    }
    
    // Right Max
    rightMax[n - 1] = heights[n - 1];
    for (let i = n - 2; i >= 0; i--) {
      rightMax[i] = Math.max(rightMax[i + 1], heights[i]);
    }
    
    // Water
    let total = 0;
    for (let i = 0; i < n; i++) {
      const minBoundary = Math.min(leftMax[i], rightMax[i]);
      water[i] = Math.max(0, minBoundary - heights[i]);
      total += water[i];
    }
    
    return { leftMax, rightMax, water, total };
  }

  // --- UI and Render Functions ---

  /**
   * Initialize SVG linear gradients
   */
  function initGradients() {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    
    // Block Gradient
    const blockGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    blockGrad.setAttribute('id', 'block-grad');
    blockGrad.setAttribute('x1', '0%');
    blockGrad.setAttribute('y1', '0%');
    blockGrad.setAttribute('x2', '0%');
    blockGrad.setAttribute('y2', '100%');
    blockGrad.innerHTML = `
      <stop offset="0%" stop-color="#475569" />
      <stop offset="100%" stop-color="#1e293b" />
    `;
    
    // Water Gradient
    const waterGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    waterGrad.setAttribute('id', 'water-grad');
    waterGrad.setAttribute('x1', '0%');
    waterGrad.setAttribute('y1', '0%');
    waterGrad.setAttribute('x2', '0%');
    waterGrad.setAttribute('y2', '100%');
    waterGrad.innerHTML = `
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.5" />
    `;

    // Left Max highlight gradient
    const lmaxGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    lmaxGrad.setAttribute('id', 'lmax-grad');
    lmaxGrad.setAttribute('x1', '0%');
    lmaxGrad.setAttribute('y1', '0%');
    lmaxGrad.setAttribute('x2', '0%');
    lmaxGrad.setAttribute('y2', '100%');
    lmaxGrad.innerHTML = `
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1d4ed8" />
    `;

    // Right Max highlight gradient
    const rmaxGrad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    rmaxGrad.setAttribute('id', 'rmax-grad');
    rmaxGrad.setAttribute('x1', '0%');
    rmaxGrad.setAttribute('y1', '0%');
    rmaxGrad.setAttribute('x2', '0%');
    rmaxGrad.setAttribute('y2', '100%');
    rmaxGrad.innerHTML = `
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#b45309" />
    `;
    
    defs.appendChild(blockGrad);
    defs.appendChild(waterGrad);
    defs.appendChild(lmaxGrad);
    defs.appendChild(rmaxGrad);
    visualizerSvg.appendChild(defs);
  }

  /**
   * Loads a new array of block heights, resets visual states, and recalculates water data.
   */
  function loadHeights(heights) {
    blockHeights = heights.map(h => Math.max(0, parseInt(h) || 0));
    arrayInput.value = blockHeights.join(',');
    calculatedData = computeWater(blockHeights);
    
    statWater.textContent = `${calculatedData.total} Units`;
    statBlocks.textContent = blockHeights.length;
    const maxHeight = Math.max(0, ...blockHeights);
    statHeight.textContent = maxHeight;
    
    stopStepper();
    generateStepperSteps();
    renderSVG();
  }

  /**
   * Generates step array for the simulator.
   */
  function generateStepperSteps() {
    steps = [];
    const n = blockHeights.length;
    if (n === 0) return;
    
    const runLeftMax = [];
    let currentLMax = 0;
    for (let i = 0; i < n; i++) {
      currentLMax = Math.max(currentLMax, blockHeights[i]);
      runLeftMax.push(currentLMax);
      steps.push({
        phase: 'leftMax',
        index: i,
        desc: `Computing Left Max: Scanning index ${i}. Previous leftMax is ${i > 0 ? runLeftMax[i-1] : 0}. Active block height is ${blockHeights[i]}. LeftMax at index ${i} becomes max(${i > 0 ? runLeftMax[i-1] : 0}, ${blockHeights[i]}) = ${currentLMax}.`,
        vars: {
          i: i,
          height: blockHeights[i],
          lmax: currentLMax,
          rmax: '-',
          water: '-'
        },
        state: {
          leftMaxSoFar: [...runLeftMax],
          rightMaxSoFar: [],
          waterSoFar: new Array(n).fill(0)
        }
      });
    }
    
    const runRightMax = new Array(n).fill(0);
    let currentRMax = 0;
    for (let i = n - 1; i >= 0; i--) {
      currentRMax = Math.max(currentRMax, blockHeights[i]);
      runRightMax[i] = currentRMax;
      steps.push({
        phase: 'rightMax',
        index: i,
        desc: `Computing Right Max: Scanning index ${i} from right. Previous rightMax is ${i < n - 1 ? runRightMax[i+1] : 0}. Active block height is ${blockHeights[i]}. RightMax at index ${i} becomes max(${i < n - 1 ? runRightMax[i+1] : 0}, ${blockHeights[i]}) = ${currentRMax}.`,
        vars: {
          i: i,
          height: blockHeights[i],
          lmax: runLeftMax[i],
          rmax: currentRMax,
          water: '-'
        },
        state: {
          leftMaxSoFar: [...runLeftMax],
          rightMaxSoFar: [...runRightMax],
          waterSoFar: new Array(n).fill(0)
        }
      });
    }
    
    const finalWater = [];
    let cumulativeWater = 0;
    for (let i = 0; i < n; i++) {
      const minB = Math.min(runLeftMax[i], runRightMax[i]);
      const w = Math.max(0, minB - blockHeights[i]);
      cumulativeWater += w;
      finalWater.push(w);
      steps.push({
        phase: 'water',
        index: i,
        desc: `Calculating water at index ${i}: Block height is ${blockHeights[i]}. Boundary height is min(LeftMax[${i}], RightMax[${i}]) = min(${runLeftMax[i]}, ${runRightMax[i]}) = ${minB}. Trapped water = max(0, ${minB} - ${blockHeights[i]}) = ${w} units. Cumulative water so far: ${cumulativeWater} units.`,
        vars: {
          i: i,
          height: blockHeights[i],
          lmax: runLeftMax[i],
          rmax: runRightMax[i],
          water: w
        },
        state: {
          leftMaxSoFar: [...runLeftMax],
          rightMaxSoFar: [...runRightMax],
          waterSoFar: [...finalWater, ...new Array(n - 1 - i).fill(0)]
        }
      });
    }
  }

  /**
   * Renders the grid, blocks, water levels, labels, and pointers on the SVG.
   */
  function renderSVG() {
    const children = Array.from(visualizerSvg.children);
    children.forEach(child => {
      if (child.tagName !== 'defs') {
        visualizerSvg.removeChild(child);
      }
    });

    const n = blockHeights.length;
    if (n === 0) return;

    const maxVal = Math.max(MAX_LOGICAL_HEIGHT, ...blockHeights);
    const plotWidth = SVG_WIDTH - PADDING_LEFT - PADDING_RIGHT;
    const plotHeight = SVG_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
    const colWidth = plotWidth / n;
    
    const getY = (val) => {
      return SVG_HEIGHT - PADDING_BOTTOM - (val / maxVal) * plotHeight;
    };
    
    const getBarHeight = (val) => {
      return (val / maxVal) * plotHeight;
    };

    // Draw Grid Lines
    for (let h = 0; h <= maxVal; h += Math.ceil(maxVal / 5)) {
      const y = getY(h);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', PADDING_LEFT);
      line.setAttribute('y1', y);
      line.setAttribute('x2', SVG_WIDTH - PADDING_RIGHT);
      line.setAttribute('y2', y);
      line.setAttribute('class', 'svg-grid-line');
      visualizerSvg.appendChild(line);
    }

    let activeLeftMax = calculatedData.leftMax;
    let activeRightMax = calculatedData.rightMax;
    let activeWater = calculatedData.water;
    let highlightIndex = -1;
    let activePhase = 'final';

    if (currentStepIndex >= 0 && currentStepIndex < steps.length) {
      const step = steps[currentStepIndex];
      activePhase = step.phase;
      highlightIndex = step.index;
      
      activeLeftMax = step.state.leftMaxSoFar;
      activeRightMax = step.state.rightMaxSoFar;
      activeWater = step.state.waterSoFar;
    }

    // Draw Water
    for (let i = 0; i < n; i++) {
      const leftBoundary = activeLeftMax[i] || 0;
      const rightBoundary = activeRightMax[i] || 0;
      const boundaryHeight = Math.min(leftBoundary, rightBoundary);
      
      const wAmount = (activePhase === 'water' || activePhase === 'final') 
        ? (activeWater[i] || 0) 
        : Math.max(0, boundaryHeight - blockHeights[i]);

      if (wAmount > 0) {
        const x = PADDING_LEFT + i * colWidth + 2;
        const y = getY(blockHeights[i] + wAmount);
        const wHeight = getBarHeight(wAmount);
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', y);
        rect.setAttribute('width', Math.max(1, colWidth - 4));
        rect.setAttribute('height', wHeight);
        rect.setAttribute('class', 'water-bar');
        visualizerSvg.appendChild(rect);
        
        if (wHeight > 15 && colWidth > 20 && activePhase === 'final') {
          const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          text.setAttribute('x', x + colWidth/2 - 2);
          text.setAttribute('y', y + wHeight/2 + 4);
          text.setAttribute('class', 'water-text');
          text.textContent = `+${wAmount}`;
          visualizerSvg.appendChild(text);
        }
      }
    }

    // Draw Columns
    for (let i = 0; i < n; i++) {
      const h = blockHeights[i];
      const x = PADDING_LEFT + i * colWidth + 2;
      const y = getY(h);
      const bHeight = getBarHeight(h);
      
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', Math.max(1, colWidth - 4));
      rect.setAttribute('height', Math.max(1, bHeight));
      
      let barClass = 'block-bar';
      if (i === highlightIndex) {
        barClass += ' active-idx';
      } else if (activePhase === 'leftMax' && i < highlightIndex && activeLeftMax[i] === h) {
        if (h === activeLeftMax[highlightIndex]) {
          barClass += ' highlight-lmax';
        }
      } else if (activePhase === 'rightMax' && i > highlightIndex && activeRightMax[i] === h) {
        if (h === activeRightMax[highlightIndex]) {
          barClass += ' highlight-rmax';
        }
      }
      
      rect.setAttribute('class', barClass);
      visualizerSvg.appendChild(rect);

      if (h > 0 && colWidth > 20) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x + colWidth/2 - 2);
        text.setAttribute('y', bHeight > 18 ? y + 14 : y - 6);
        text.setAttribute('class', 'height-label');
        if (bHeight <= 18) {
          text.setAttribute('fill', '#94a3b8');
        }
        text.textContent = h;
        visualizerSvg.appendChild(text);
      }
    }

    // Draw Index Labels
    for (let i = 0; i < n; i++) {
      const x = PADDING_LEFT + i * colWidth + colWidth/2;
      const y = SVG_HEIGHT - PADDING_BOTTOM + 20;
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', x);
      text.setAttribute('y', y);
      text.setAttribute('class', 'index-label');
      if (i === highlightIndex) {
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#3b82f6');
      }
      text.textContent = i;
      visualizerSvg.appendChild(text);
    }

    // Dynamic Helpers
    if (highlightIndex !== -1 && currentStepIndex >= 0) {
      const step = steps[currentStepIndex];
      const i = step.index;
      
      if (step.phase === 'water') {
        const lMaxVal = activeLeftMax[i] || 0;
        const rMaxVal = activeRightMax[i] || 0;
        const minVal = Math.min(lMaxVal, rMaxVal);
        
        const lLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        lLine.setAttribute('x1', PADDING_LEFT);
        lLine.setAttribute('y1', getY(lMaxVal));
        lLine.setAttribute('x2', PADDING_LEFT + i * colWidth + colWidth/2);
        lLine.setAttribute('y2', getY(lMaxVal));
        lLine.setAttribute('stroke', '#3b82f6');
        lLine.setAttribute('stroke-width', '1.5');
        lLine.setAttribute('stroke-dasharray', '3,3');
        visualizerSvg.appendChild(lLine);
        
        const rLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        rLine.setAttribute('x1', PADDING_LEFT + i * colWidth + colWidth/2);
        rLine.setAttribute('y1', getY(rMaxVal));
        rLine.setAttribute('x2', SVG_WIDTH - PADDING_RIGHT);
        rLine.setAttribute('y2', getY(rMaxVal));
        rLine.setAttribute('stroke', '#f59e0b');
        rLine.setAttribute('stroke-width', '1.5');
        rLine.setAttribute('stroke-dasharray', '3,3');
        visualizerSvg.appendChild(rLine);
        
        if (minVal > blockHeights[i]) {
          const wLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          wLine.setAttribute('x1', PADDING_LEFT + i * colWidth + 2);
          wLine.setAttribute('y1', getY(minVal));
          wLine.setAttribute('x2', PADDING_LEFT + (i + 1) * colWidth - 2);
          wLine.setAttribute('y2', getY(minVal));
          wLine.setAttribute('class', 'svg-helper-line');
          visualizerSvg.appendChild(wLine);
        }
      }
    }

    // Transparent overlays for hovering & tooltip
    for (let i = 0; i < n; i++) {
      const x = PADDING_LEFT + i * colWidth;
      
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', PADDING_TOP);
      rect.setAttribute('width', colWidth);
      rect.setAttribute('height', plotHeight);
      rect.setAttribute('class', 'bar-hover-overlay');
      
      rect.addEventListener('mousemove', (e) => {
        if (isDragging) return;
        
        const lMax = calculatedData.leftMax[i];
        const rMax = calculatedData.rightMax[i];
        const waterVal = calculatedData.water[i];
        
        tooltip.innerHTML = `
          <strong>Index ${i}</strong><br/>
          Height: ${blockHeights[i]} units<br/>
          Left Max: ${lMax} units<br/>
          Right Max: ${rMax} units<br/>
          <span style="color: #22d3ee">Trapped Water: ${waterVal} units</span>
        `;
        
        const wrapperRect = visualizerSvg.parentNode.getBoundingClientRect();
        tooltip.style.left = `${e.clientX - wrapperRect.left}px`;
        tooltip.style.top = `${e.clientY - wrapperRect.top}px`;
        tooltip.classList.remove('hidden');
      });
      
      rect.addEventListener('mouseleave', () => {
        tooltip.classList.add('hidden');
      });
      
      visualizerSvg.appendChild(rect);
    }
  }

  function handleDragDraw(e) {
    const rect = visualizerSvg.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    
    if (!clientX || !clientY) return;

    const clickX = clientX - rect.left;
    const clickY = clientY - rect.top;
    
    const plotWidth = rect.width * (SVG_WIDTH - PADDING_LEFT - PADDING_RIGHT) / SVG_WIDTH;
    const paddingLeftRatio = rect.width * PADDING_LEFT / SVG_WIDTH;
    
    let relativeX = clickX - paddingLeftRatio;
    if (relativeX < 0) relativeX = 0;
    if (relativeX > plotWidth) relativeX = plotWidth;
    
    const xPercent = relativeX / plotWidth;
    const colIndex = Math.floor(xPercent * blockHeights.length);
    
    if (colIndex >= 0 && colIndex < blockHeights.length) {
      const plotHeight = rect.height * (SVG_HEIGHT - PADDING_TOP - PADDING_BOTTOM) / SVG_HEIGHT;
      const paddingTopRatio = rect.height * PADDING_TOP / SVG_HEIGHT;
      
      let relativeY = clickY - paddingTopRatio;
      if (relativeY < 0) relativeY = 0;
      if (relativeY > plotHeight) relativeY = plotHeight;
      
      const yPercent = 1 - (relativeY / plotHeight);
      const newHeight = Math.min(MAX_LOGICAL_HEIGHT, Math.max(0, Math.round(yPercent * MAX_LOGICAL_HEIGHT)));
      
      if (blockHeights[colIndex] !== newHeight) {
        blockHeights[colIndex] = newHeight;
        loadHeights(blockHeights);
      }
    }
  }

  function renderStepWalkthrough() {
    if (currentStepIndex === -1) {
      stepperStatusPanel.classList.add('hidden');
      traceVars.classList.add('hidden');
      stepByStepBox.querySelector('.placeholder-text').classList.remove('hidden');
      traceText.textContent = '';
      stepPrevBtn.disabled = true;
      renderSVG();
      return;
    }
    
    stepperStatusPanel.classList.remove('hidden');
    traceVars.classList.remove('hidden');
    stepByStepBox.querySelector('.placeholder-text').classList.add('hidden');
    
    const step = steps[currentStepIndex];
    traceI.textContent = step.vars.i;
    traceHeight.textContent = step.vars.height;
    traceLmax.textContent = step.vars.lmax;
    traceRmax.textContent = step.vars.rmax;
    traceWater.textContent = step.vars.water;
    traceText.textContent = step.desc;
    
    let progressVal = ((currentStepIndex + 1) / steps.length) * 100;
    stepperProgressFill.style.width = `${progressVal}%`;
    
    let phaseTitle = 'Phase 1: Left Maximums (O(N) pass)';
    if (step.phase === 'rightMax') {
      phaseTitle = 'Phase 2: Right Maximums (O(N) pass)';
    } else if (step.phase === 'water') {
      phaseTitle = 'Phase 3: Trapping Rain Water Computation';
    }
    
    stepperStepDesc.innerHTML = `<strong>${phaseTitle}</strong> &mdash; Step ${currentStepIndex + 1} of ${steps.length}`;
    
    stepPrevBtn.disabled = currentStepIndex === 0;
    stepNextBtn.disabled = currentStepIndex === steps.length - 1;
    
    renderSVG();
  }

  function stepNext() {
    if (currentStepIndex < steps.length - 1) {
      currentStepIndex++;
      renderStepWalkthrough();
    } else {
      stopStepper();
    }
  }

  function stepPrev() {
    if (currentStepIndex > 0) {
      currentStepIndex--;
      renderStepWalkthrough();
    }
  }

  function togglePlay() {
    if (isPlaying) {
      pauseStepper();
    } else {
      playStepper();
    }
  }

  function playStepper() {
    if (steps.length === 0) return;
    
    isPlaying = true;
    playIcon.innerHTML = `<rect x="6" y="4" width="4" height="16" fill="none" stroke="currentColor" stroke-width="2"></rect><rect x="14" y="4" width="4" height="16" fill="none" stroke="currentColor" stroke-width="2"></rect>`;
    playBtn.title = "Pause Simulation";
    playBtn.classList.remove('btn-accent');
    playBtn.classList.add('btn-outline');

    if (currentStepIndex === steps.length - 1) {
      currentStepIndex = -1;
    }

    playInterval = setInterval(() => {
      stepNext();
    }, stepperSpeed);
  }

  function pauseStepper() {
    isPlaying = false;
    playIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;
    playBtn.title = "Play Step-by-Step";
    playBtn.classList.remove('btn-outline');
    playBtn.classList.add('btn-accent');
    if (playInterval) {
      clearInterval(playInterval);
    }
  }

  function stopStepper() {
    pauseStepper();
    currentStepIndex = -1;
    renderStepWalkthrough();
  }

  // --- Event Listeners ---

  function initEventListeners() {
    applyBtn.addEventListener('click', () => {
      let raw = arrayInput.value.replace(/[\[\]]/g, '').trim();
      let arr = raw.split(',').map(v => parseInt(v.trim()) || 0);
      loadHeights(arr);
    });
    
    arrayInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        applyBtn.click();
      }
    });

    randomBtn.addEventListener('click', () => {
      const size = Math.floor(Math.random() * 8) + 6;
      const arr = [];
      for (let i = 0; i < size; i++) {
        if (Math.random() < 0.25) {
          arr.push(0);
        } else {
          arr.push(Math.floor(Math.random() * 7));
        }
      }
      loadHeights(arr);
    });

    presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-preset');
        if (val) {
          let arr = val.split(',').map(Number);
          loadHeights(arr);
        }
      });
    });

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const tabId = btn.getAttribute('data-tab');
        document.getElementById(`tab-${tabId}`).classList.add('active');
      });
    });

    playBtn.addEventListener('click', togglePlay);
    stepNextBtn.addEventListener('click', stepNext);
    stepPrevBtn.addEventListener('click', stepPrev);
    resetStepperBtn.addEventListener('click', stopStepper);

    speedSlider.addEventListener('input', () => {
      stepperSpeed = parseInt(speedSlider.value);
      if (isPlaying) {
        clearInterval(playInterval);
        playStepper();
      }
    });

    visualizerSvg.addEventListener('mousedown', (e) => {
      isDragging = true;
      tooltip.classList.add('hidden');
      handleDragDraw(e);
    });

    visualizerSvg.addEventListener('mousemove', (e) => {
      if (isDragging) {
        handleDragDraw(e);
      }
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Touch Support
    visualizerSvg.addEventListener('touchstart', (e) => {
      isDragging = true;
      tooltip.classList.add('hidden');
      handleDragDraw(e);
      e.preventDefault();
    }, { passive: false });

    visualizerSvg.addEventListener('touchmove', (e) => {
      if (isDragging) {
        handleDragDraw(e);
        e.preventDefault();
      }
    }, { passive: false });

    visualizerSvg.addEventListener('touchend', () => {
      isDragging = false;
    });
  }

  function syntaxHighlightSnippets() {
    const codeBlocks = document.querySelectorAll('code.language-js');
    const keywords = ['function', 'let', 'const', 'if', 'else', 'while', 'return', 'new', 'for', 'Math.max', 'Math.min', 'break'];
    
    codeBlocks.forEach(block => {
      let html = block.innerHTML;
      html = html.replace(/(\/\/.*)/g, '<span class="comment">$1</span>');
      
      keywords.forEach(kw => {
        const regex = new RegExp(`\\b(${kw})\\b`, 'g');
        html = html.replace(regex, '<span class="keyword">$1</span>');
      });

      html = html.replace(/\b(\d+)\b/g, '<span class="number">$1</span>');
      html = html.replace(/\b(trapRainWaterOptimal|trapRainWaterDP|trapRainWaterStack|fill|push|pop|length)\b/g, '<span class="function">$1</span>');
      block.innerHTML = html;
    });
  }
});
