

document.addEventListener('DOMContentLoaded', () => {
  
  const profitTimeInput = document.getElementById('profit-time-input');
  const profitApplyBtn = document.getElementById('profit-apply-btn');
  const profitMaxEarnings = document.getElementById('profit-max-earnings');
  const profitSolutionsCount = document.getElementById('profit-solutions-count');
  const profitSolutionsContainer = document.getElementById('profit-solutions-container');
  const timelineSvg = document.getElementById('timeline-svg');
  const timelineTooltip = document.getElementById('timeline-tooltip');

  
  const playAddButtons = document.querySelectorAll('.btn-play-add');
  const playResetBtn = document.getElementById('play-reset-btn');
  const playEarnings = document.getElementById('play-earnings');
  const playTime = document.getElementById('play-time');
  const playTimeLimit = document.getElementById('play-time-limit');
  const playTimeFill = document.getElementById('play-time-fill');
  const playQueueDisplay = document.getElementById('play-queue-display');
  const playComparisonStatus = document.getElementById('play-comparison-status');

  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  
  let totalTimeLimitN = 13;
  let activeProfitSolutions = [];
  let selectedProfitSolutionIdx = 0;
  
  // Playground State
  let playgroundQueue = [];

  // Initialize
  runProfitSolver();
  initProfitEventListeners();
  syntaxHighlightSnippets();

  function runProfitSolver() {
    totalTimeLimitN = Math.max(0, parseInt(profitTimeInput.value) || 0);
    profitTimeInput.value = totalTimeLimitN;
    playTimeLimit.textContent = totalTimeLimitN;

    const result = solveMaxProfit(totalTimeLimitN);
    activeProfitSolutions = result.solutions;
    selectedProfitSolutionIdx = 0;

    // Update Stats
    profitMaxEarnings.textContent = `$${result.maxEarnings}`;
    profitSolutionsCount.textContent = result.solutions.length;

    // Render Solutions
    renderSolutionsList(result.solutions, result.maxEarnings);
    
    // Draw Timeline for first solution
    drawTimelineAtIndex(0);

    // Refresh Playground limits
    updatePlaygroundDisplay();
  }

  function getProfitEarnings(t, p, c, n) {
    let totalTime = 5 * t + 4 * p + 10 * c;
    if (totalTime > n) return -1;
    
    let earnings = 0;
    for (let j = 1; j <= t; j++) {
      earnings += (n - 5 * j) * 1500;
    }
    let timeAfterT = 5 * t;
    for (let k = 1; k <= p; k++) {
      earnings += (n - timeAfterT - 4 * k) * 1000;
    }
    let timeAfterP = 5 * t + 4 * p;
    for (let m = 1; m <= c; m++) {
      earnings += (n - timeAfterP - 10 * m) * 2000;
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
          if (5 * t + 4 * p + 10 * c <= n) {
            const earnings = getProfitEarnings(t, p, c, n);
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

  function renderSolutionsList(solutions, maxEarnings) {
    profitSolutionsContainer.innerHTML = '';
    
    if (maxEarnings === 0) {
      const div = document.createElement('div');
      div.className = 'placeholder-text';
      div.style.padding = '0.5rem';
      div.textContent = 'No profitable configuration can fit in this time limit.';
      profitSolutionsContainer.appendChild(div);
      return;
    }

    solutions.forEach((sol, index) => {
      const btn = document.createElement('button');
      btn.className = `solution-option-btn ${index === selectedProfitSolutionIdx ? 'active' : ''}`;
      
      const countsText = [];
      if (sol.T > 0) countsText.push(`Theatres: ${sol.T}`);
      if (sol.P > 0) countsText.push(`Pubs: ${sol.P}`);
      if (sol.C > 0) countsText.push(`Commercial Parks: ${sol.C}`);
      
      btn.innerHTML = `
        <div>
          <span style="font-weight: 600; color: white;">Solution #${index + 1}</span> &mdash; 
          <span style="font-size:0.825rem;">${countsText.join(', ')}</span>
        </div>
        <div class="solution-text-bold">T: ${sol.T} P: ${sol.P} C: ${sol.C}</div>
      `;
      
      btn.addEventListener('click', () => {
        document.querySelectorAll('.solution-option-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedProfitSolutionIdx = index;
        drawTimelineAtIndex(index);
      });
      
      profitSolutionsContainer.appendChild(btn);
    });
  }

  function drawTimelineAtIndex(index) {
    if (activeProfitSolutions.length === 0 || index >= activeProfitSolutions.length) {
      clearTimelineSVG();
      return;
    }
    
    const sol = activeProfitSolutions[index];
    
    const queue = [];
    for (let i = 0; i < sol.T; i++) queue.push('T');
    for (let i = 0; i < sol.P; i++) queue.push('P');
    for (let i = 0; i < sol.C; i++) queue.push('C');
    
    renderTimelineSVG(queue, timelineSvg, totalTimeLimitN, timelineTooltip);
  }

  function clearTimelineSVG() {
    timelineSvg.innerHTML = '';
  }

  function renderTimelineSVG(queue, svgEl, limitN, tooltipEl) {
    svgEl.innerHTML = '';
    
    const width = 800;
    const height = 240;
    const paddingLeft = 140;
    const paddingRight = 40;
    const paddingTop = 30;
    const paddingBottom = 40;

    const plotWidth = width - paddingLeft - paddingRight;
    const plotHeight = height - paddingTop - paddingBottom;
    
    const getX = (val) => {
      if (limitN <= 0) return paddingLeft;
      return paddingLeft + (val / limitN) * plotWidth;
    };

    // Draw Grid Lines
    const gridSpacing = limitN > 20 ? 5 : (limitN > 40 ? 10 : 1);
    for (let t = 0; t <= limitN; t += gridSpacing) {
      const x = getX(t);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x);
      line.setAttribute('y1', paddingTop);
      line.setAttribute('x2', x);
      line.setAttribute('y2', height - paddingBottom);
      line.setAttribute('class', 'timeline-grid-line');
      svgEl.appendChild(line);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', x);
      text.setAttribute('y', height - paddingBottom + 18);
      text.setAttribute('class', 'timeline-axis-label');
      text.textContent = `${t}h`;
      svgEl.appendChild(text);
    }

    if (queue.length === 0) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', width/2 + 50);
      text.setAttribute('y', height/2);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', 'var(--text-muted)');
      text.setAttribute('font-style', 'italic');
      text.textContent = 'Timeline is empty. (Nothing built)';
      svgEl.appendChild(text);
      return;
    }

    const rowHeight = Math.min(35, plotHeight / queue.length);
    const rowSpacing = Math.min(10, (plotHeight - rowHeight * queue.length) / (queue.length + 1));
    
    let runningTime = 0;

    queue.forEach((itemType, idx) => {
      const duration = itemType === 'T' ? 5 : (itemType === 'P' ? 4 : 10);
      const rate = itemType === 'T' ? 1500 : (itemType === 'P' ? 1000 : 2000);
      const name = itemType === 'T' ? 'Theatre' : (itemType === 'P' ? 'Pub' : 'Comm. Park');
      const colorClass = itemType === 'T' ? 't' : (itemType === 'P' ? 'p' : 'c');
      
      const start = runningTime;
      const end = runningTime + duration;
      runningTime = end;

      const y = paddingTop + rowSpacing + idx * (rowHeight + rowSpacing);

      // Label row
      const rowHeader = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      rowHeader.setAttribute('x', 20);
      rowHeader.setAttribute('y', y + rowHeight / 2 + 4);
      rowHeader.setAttribute('fill', '#fff');
      rowHeader.setAttribute('font-size', '11px');
      rowHeader.setAttribute('font-weight', '600');
      rowHeader.textContent = `#${idx+1}: ${name}`;
      svgEl.appendChild(rowHeader);

      if (end <= limitN) {
        // Const Block
        const rectConst = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rectConst.setAttribute('x', getX(start));
        rectConst.setAttribute('y', y);
        rectConst.setAttribute('width', getX(end) - getX(start));
        rectConst.setAttribute('height', rowHeight);
        rectConst.setAttribute('class', 'timeline-svg-block-const');
        svgEl.appendChild(rectConst);

        // Op Block
        const rectOp = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rectOp.setAttribute('x', getX(end));
        rectOp.setAttribute('y', y);
        rectOp.setAttribute('width', getX(limitN) - getX(end));
        rectOp.setAttribute('height', rowHeight);
        rectOp.setAttribute('class', `timeline-svg-block-${colorClass}`);
        svgEl.appendChild(rectOp);

        // Hover Tooltip overlay
        const hoverOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        hoverOverlay.setAttribute('x', getX(start));
        hoverOverlay.setAttribute('y', y);
        hoverOverlay.setAttribute('width', getX(limitN) - getX(start));
        hoverOverlay.setAttribute('height', rowHeight);
        hoverOverlay.setAttribute('fill', 'transparent');
        hoverOverlay.style.cursor = 'pointer';

        hoverOverlay.addEventListener('mousemove', (e) => {
          const opTime = limitN - end;
          const earnVal = opTime * rate;
          tooltipEl.innerHTML = `
            <strong>${name} #${idx + 1}</strong><br/>
            Construction: ${start}h &rarr; ${end}h (${duration}h)<br/>
            Operational: ${end}h &rarr; ${limitN}h (${opTime}h)<br/>
            Rate: $${rate}/h<br/>
            <span style="color: #10b981">Earnings: $${earnVal}</span>
          `;
          const wrapperRect = svgEl.parentNode.getBoundingClientRect();
          tooltipEl.style.left = `${e.clientX - wrapperRect.left}px`;
          tooltipEl.style.top = `${e.clientY - wrapperRect.top}px`;
          tooltipEl.classList.remove('hidden');
        });

        hoverOverlay.addEventListener('mouseleave', () => tooltipEl.classList.add('hidden'));
        svgEl.appendChild(hoverOverlay);

        const opTime = limitN - end;
        if (opTime > 0 && (getX(limitN) - getX(end)) > 60) {
          const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          label.setAttribute('x', getX(end) + (getX(limitN) - getX(end)) / 2);
          label.setAttribute('y', y + rowHeight / 2 + 4);
          label.setAttribute('class', 'timeline-text');
          label.textContent = `+$${opTime * rate}`;
          svgEl.appendChild(label);
        }
      } else {
        const rectConst = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rectConst.setAttribute('x', getX(start));
        rectConst.setAttribute('y', y);
        rectConst.setAttribute('width', getX(limitN) - getX(start));
        rectConst.setAttribute('height', rowHeight);
        rectConst.setAttribute('fill', '#991b1b');
        rectConst.setAttribute('stroke', 'rgba(255,255,255,0.1)');
        rectConst.setAttribute('stroke-dasharray', '3,3');
        svgEl.appendChild(rectConst);

        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', getX(start) + (getX(limitN) - getX(start))/2);
        label.setAttribute('y', y + rowHeight / 2 + 4);
        label.setAttribute('class', 'timeline-text');
        label.setAttribute('fill', '#fca5a5');
        label.textContent = 'Incomplete';
        svgEl.appendChild(label);
      }
    });
  }

  function calculateQueueEarnings(queue, limitN) {
    let runningTime = 0;
    let totalEarnings = 0;
    
    queue.forEach(item => {
      const duration = item === 'T' ? 5 : (item === 'P' ? 4 : 10);
      const rate = item === 'T' ? 1500 : (item === 'P' ? 1000 : 2000);
      
      const finish = runningTime + duration;
      runningTime = finish;
      
      if (finish <= limitN) {
        totalEarnings += (limitN - finish) * rate;
      }
    });
    
    return { totalEarnings, runningTime };
  }

  function updatePlaygroundDisplay() {
    const { totalEarnings, runningTime } = calculateQueueEarnings(playgroundQueue, totalTimeLimitN);

    playEarnings.textContent = `$${totalEarnings}`;
    playTime.textContent = runningTime;
    
    const timePercentage = Math.min(100, (runningTime / totalTimeLimitN) * 100);
    playTimeFill.style.width = `${timePercentage}%`;
    
    if (runningTime > totalTimeLimitN) {
      playTimeFill.style.background = 'var(--danger)';
      playTime.style.color = 'var(--danger)';
    } else {
      playTimeFill.style.background = 'var(--accent-color)';
      playTime.style.color = 'white';
    }

    if (playgroundQueue.length === 0) {
      playQueueDisplay.innerHTML = 'Queue is empty. Click buttons above to schedule building.';
    } else {
      const names = playgroundQueue.map(item => {
        const name = item === 'T' ? 'Theatre' : (item === 'P' ? 'Pub' : 'Comm. Park');
        return `<span class="legend-box block-${item.toLowerCase()}" style="width:8px; height:8px; margin-right:3px;"></span>${name}`;
      });
      playQueueDisplay.innerHTML = names.join(' &rarr; ');
    }

    const optimalResult = solveMaxProfit(totalTimeLimitN);
    const optimalVal = optimalResult.maxEarnings;

    if (playgroundQueue.length === 0) {
      playComparisonStatus.textContent = '';
      playComparisonStatus.className = 'mt-3';
    } else if (runningTime > totalTimeLimitN) {
      playComparisonStatus.textContent = '❌ Limit exceeded! Some buildings are not completed within the time limit.';
      playComparisonStatus.className = 'mt-3';
      playComparisonStatus.style.color = 'var(--danger)';
    } else if (totalEarnings === optimalVal) {
      playComparisonStatus.textContent = `🌟 PERFECT! You matched the optimal earnings of $${optimalVal}!`;
      playComparisonStatus.className = 'mt-3';
      playComparisonStatus.style.color = 'var(--success)';
    } else {
      playComparisonStatus.textContent = `💡 Earnings: $${totalEarnings}. Optimal is $${optimalVal}. Rearrange or select different builds to maximize profit!`;
      playComparisonStatus.className = 'mt-3';
      playComparisonStatus.style.color = 'var(--warning)';
    }
  }

  function initProfitEventListeners() {
    profitApplyBtn.addEventListener('click', runProfitSolver);
    
    profitTimeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runProfitSolver();
    });

    const profitPresets = document.querySelectorAll('[data-profit-preset]');
    profitPresets.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-profit-preset');
        if (val) {
          profitTimeInput.value = val;
          runProfitSolver();
        }
      });
    });

    playAddButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const buildType = btn.getAttribute('data-build');
        playgroundQueue.push(buildType);
        updatePlaygroundDisplay();
      });
    });

    playResetBtn.addEventListener('click', () => {
      playgroundQueue = [];
      updatePlaygroundDisplay();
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
      html = html.replace(/\b(getEarnings|solveMaxProfit|fill|push|pop|length)\b/g, '<span class="function">$1</span>');
      block.innerHTML = html;
    });
  }
});
