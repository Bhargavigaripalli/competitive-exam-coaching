document.addEventListener('DOMContentLoaded', () => {

  // 1. MOBILE SIDEBAR DRAWER TOGGLE
  const dbHamburger = document.querySelector('.db-hamburger');
  const dbSidebar = document.querySelector('.db-sidebar');

  if (dbHamburger && dbSidebar) {
    dbHamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      dbSidebar.classList.toggle('active');
      dbHamburger.classList.toggle('active');
    });

    // Close when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (dbSidebar.classList.contains('active') && !dbSidebar.contains(e.target) && !dbHamburger.contains(e.target)) {
        dbSidebar.classList.remove('active');
        dbHamburger.classList.remove('active');
      }
    });
  }

  // 2. RENDER DYNAMIC SVG LINE CHART (ADMIN / USER DASHBOARD)
  const lineChartBox = document.getElementById('analytics-line-chart');
  if (lineChartBox) {
    const data = [30, 45, 38, 70, 58, 85, 90]; // mock enrollment/progress numbers
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    renderSVGLineChart(lineChartBox, data, labels);
  }

  function renderSVGLineChart(container, data, labels) {
    const width = container.clientWidth || 500;
    const height = 220;
    const paddingLeft = 40;
    const paddingBottom = 30;
    const paddingTop = 20;
    const paddingRight = 20;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;
    const maxVal = 100;

    // Helper coordinates mapper
    const getX = (index) => paddingLeft + (index / (data.length - 1)) * chartWidth;
    const getY = (value) => height - paddingBottom - (value / maxVal) * chartHeight;

    let gridLinesHtml = '';
    // Y-axis grid lines (4 lines)
    for (let i = 0; i <= 4; i++) {
      const val = (maxVal / 4) * i;
      const y = getY(val);
      gridLinesHtml += `
        <line x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" class="chart-grid-line" />
        <text x="${paddingLeft - 10}" y="${y + 4}" class="chart-axis-text" text-anchor="end">${val}</text>
      `;
    }

    // X-axis label texts
    let labelsHtml = '';
    labels.forEach((label, idx) => {
      const x = getX(idx);
      labelsHtml += `
        <text x="${x}" y="${height - 10}" class="chart-axis-text" text-anchor="middle">${label}</text>
      `;
    });

    // Build line path & area path
    let linePath = `M ${getX(0)} ${getY(data[0])}`;
    let areaPath = `M ${getX(0)} ${height - paddingBottom} L ${getX(0)} ${getY(data[0])}`;

    // Curve interpolation using Bezier curves
    for (let i = 1; i < data.length; i++) {
      const x0 = getX(i - 1);
      const y0 = getY(data[i - 1]);
      const x1 = getX(i);
      const y1 = getY(data[i]);
      
      const cpX1 = x0 + (x1 - x0) / 2;
      const cpY1 = y0;
      const cpX2 = x0 + (x1 - x0) / 2;
      const cpY2 = y1;

      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x1} ${y1}`;
      areaPath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x1} ${y1}`;
    }

    areaPath += ` L ${getX(data.length - 1)} ${height - paddingBottom} Z`;

    // Data interactive circular vertices
    let circlesHtml = '';
    data.forEach((val, idx) => {
      circlesHtml += `
        <circle cx="${getX(idx)}" cy="${getY(val)}" r="5" class="chart-dot" data-val="${val}" />
      `;
    });

    // Put it all inside SVG string
    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
        <defs>
          <linearGradient id="chart-blue-purple-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#2563eb" />
            <stop offset="100%" stop-color="#7c3aed" />
          </linearGradient>
          <linearGradient id="chart-area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563eb" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        ${gridLinesHtml}
        <path d="${areaPath}" class="chart-area" />
        <path d="${linePath}" class="chart-line" />
        ${circlesHtml}
        ${labelsHtml}
      </svg>
    `;

    // Add dynamic value hover effects and click redirect
    const dots = container.querySelectorAll('.chart-dot');
    dots.forEach(dot => {
      dot.style.cursor = 'pointer';
      dot.addEventListener('click', () => {
        window.location.href = '404.html';
      });
      dot.addEventListener('mouseover', (e) => {
        const val = e.target.getAttribute('data-val');
        if (window.showToast) {
          // Toast or simple custom tip. Let's just create a micro tooltip inside dashboard
        }
      });
    });
  }

  // 3. RENDER DYNAMIC SVG DONUT CHART (ADMIN PAGE)
  const donutChartBox = document.getElementById('analytics-donut-chart');
  if (donutChartBox) {
    const categories = [
      { name: 'JEE Prep', value: 45, color: '#2563eb' },
      { name: 'NEET Prep', value: 30, color: '#7c3aed' },
      { name: 'UPSC Prep', value: 15, color: '#06b6d4' },
      { name: 'Others', value: 10, color: '#f97316' }
    ];
    renderSVGDonutChart(donutChartBox, categories);
  }

  function renderSVGDonutChart(container, categories) {
    const radius = 70;
    const circ = 2 * Math.PI * radius; // ~439.8
    let currentOffset = 0;
    let pathsHtml = '';
    let legendsHtml = '';

    categories.forEach(cat => {
      const percentage = cat.value;
      const strokeVal = (percentage / 100) * circ;
      const strokeOffset = circ - strokeVal + currentOffset;
      currentOffset -= strokeVal;

      pathsHtml += `
        <circle cx="100" cy="100" r="${radius}" 
          class="donut-slice"
          stroke="${cat.color}" 
          stroke-width="18" 
          stroke-dasharray="${strokeVal} ${circ - strokeVal}" 
          stroke-dashoffset="${strokeOffset}" 
        />
      `;

      legendsHtml += `
        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: ${cat.color}; display: inline-block;"></span>
            <span style="color: var(--color-text-secondary);">${cat.name}</span>
          </div>
          <span style="font-weight: 700; color: var(--color-text-primary);">${percentage}%</span>
        </div>
      `;
    });

    container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 2rem; flex-wrap: wrap; justify-content: center;">
        <svg width="200" height="200" class="donut-svg">
          <circle cx="100" cy="100" r="${radius}" stroke="rgba(255,255,255,0.03)" stroke-width="18" fill="none" />
          ${pathsHtml}
          <text x="100" y="105" text-anchor="middle" font-family="var(--font-primary)" font-weight="700" fill="var(--color-text-primary)" font-size="1.25rem">Stats</text>
        </svg>
        <div style="flex-grow: 1; min-width: 150px;">
          ${legendsHtml}
        </div>
      </div>
    `;
  }

  // 4. ANIMATE USER PROGRESS RINGS
  const progressRing = document.querySelector('.progress-ring-circle-active');
  if (progressRing) {
    const percent = parseInt(progressRing.getAttribute('data-percent') || '0', 10);
    const radius = progressRing.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;

    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRing.style.strokeDashoffset = circumference;

    // Trigger transition
    setTimeout(() => {
      const offset = circumference - (percent / 100) * circumference;
      progressRing.style.strokeDashoffset = offset;
    }, 300);
  }

  // 5. INTERACTIVE STUDY CALENDAR (DASHBOARD SIDEBAR/CARD)
  const calendarBox = document.getElementById('study-calendar');
  if (calendarBox) {
    renderCalendar(calendarBox);
  }

  function renderCalendar(container) {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth(); // June is 5 (0-indexed)

    // Month details
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    // First day of month
    const firstDay = new Date(year, month, 1).getDay();
    // Days in month
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let gridHtml = '';
    
    // Day headers
    const daysArr = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    daysArr.forEach(day => {
      gridHtml += `<div class="calendar-day-header">${day}</div>`;
    });

    // Blank cells before first day
    for (let i = 0; i < firstDay; i++) {
      gridHtml += `<div class="calendar-day" style="opacity: 0; pointer-events: none;"></div>`;
    }

    // Days list
    const currentDayActive = today.getDate();
    // mock study tasks events dates (e.g. 5, 12, 19, 25)
    const eventDays = [5, 12, 18, 26];

    for (let d = 1; d <= daysInMonth; d++) {
      const isActive = d === currentDayActive ? 'active' : '';
      const isEvent = eventDays.includes(d) ? 'event' : '';
      gridHtml += `
        <div class="calendar-day ${isActive} ${isEvent}" data-day="${d}">
          ${d}
        </div>
      `;
    }

    container.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
        <div style="font-family: var(--font-primary); font-weight: 700; color: var(--color-text-primary); font-size: 0.95rem;">
          ${monthNames[month]} ${year}
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button class="cal-nav" style="padding: 2px 6px; background: rgba(255,255,255,0.03); border:1px solid var(--border-color); border-radius:4px; font-size: 0.75rem;">&lt;</button>
          <button class="cal-nav" style="padding: 2px 6px; background: rgba(255,255,255,0.03); border:1px solid var(--border-color); border-radius:4px; font-size: 0.75rem;">&gt;</button>
        </div>
      </div>
      <div class="calendar-grid">
        ${gridHtml}
      </div>
    `;

    // Interactive day clicks triggers event detail toasts
    const dayCells = container.querySelectorAll('.calendar-day[data-day]');
    dayCells.forEach(cell => {
      cell.addEventListener('click', function() {
        const day = this.getAttribute('data-day');
        
        // Remove active class from others
        dayCells.forEach(c => c.classList.remove('active'));
        this.classList.add('active');

        if (eventDays.includes(parseInt(day, 10))) {
          if (window.showToast) {
            const mockEvents = {
              5: "NEET Physics Doubt Clearing Session - 4:00 PM",
              12: "UPSC Current Affairs Mock Test - 10:00 AM",
              18: "IIT-JEE Advanced Mathematics Seminar - 2:00 PM",
              26: "Scholarship Test Evaluation Results - 6:00 PM"
            };
            window.showToast(`Event: ${mockEvents[day]}`, 'success');
          }
        } else {
          if (window.showToast) window.showToast(`No special events scheduled for Day ${day}.`, 'success');
        }
      });
    });
  }
});
