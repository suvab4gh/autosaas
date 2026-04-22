document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Number Counter Animation
  const stats = document.querySelectorAll('.stat-num');
  let hasAnimatedStats = false;

  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !hasAnimatedStats) {
      hasAnimatedStats = true;
      stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const duration = 2000; // ms
        const increment = target / (duration / 16); // 60fps
        let current = 0;

        const updateCounter = () => {
          current += increment;
          if (current < target) {
            stat.textContent = Math.ceil(current);
            requestAnimationFrame(updateCounter);
          } else {
            stat.textContent = target;
          }
        };

        if (target > 0) {
          updateCounter();
        } else {
          stat.textContent = target;
        }
      });
    }
  });

  const heroStatsSection = document.querySelector('.hero-stats');
  if (heroStatsSection) {
    statsObserver.observe(heroStatsSection);
  }

  // Live Terminal Animation
  const terminalBody = document.getElementById('terminalBody');
  if (terminalBody) {
    const lines = terminalBody.querySelectorAll('.t-line:not(.t-blink)');
    let currentLine = 0;

    const showNextLine = () => {
      if (currentLine < lines.length) {
        lines[currentLine].style.display = 'block';
        lines[currentLine].style.animation = 'none'; // reset
        lines[currentLine].offsetHeight; // trigger reflow
        lines[currentLine].style.animation = null; 
        
        terminalBody.scrollTop = terminalBody.scrollHeight;
        
        // Vary typing speed depending on if it's a command, loading, or result
        let delay = 800;
        if (lines[currentLine].classList.contains('t-dim')) delay = 1500;
        if (lines[currentLine].querySelector('.t-prompt')) delay = 500;
        
        currentLine++;
        setTimeout(showNextLine, delay);
      }
    };

    // Initially hide all lines except the blink cursor
    lines.forEach(line => line.style.display = 'none');

    // Start terminal animation when it comes into view
    const terminalObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setTimeout(showNextLine, 1000);
        terminalObserver.disconnect();
      }
    });

    terminalObserver.observe(document.querySelector('.terminal-shell'));
  }

  // Profit Bar Animation
  const profitBarFill = document.getElementById('profitBarFill');
  if (profitBarFill) {
    const profitObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setTimeout(() => {
          profitBarFill.style.width = '100%';
        }, 500);
        profitObserver.disconnect();
      }
    });
    profitObserver.observe(document.querySelector('.bento-card--metric'));
  }

  // Demo Interaction
  const demoRunBtn = document.getElementById('demoRunBtn');
  const demoInput = document.getElementById('demoInput');
  const stageIds = ['Intake', 'Codegen', 'Deploy', 'Monetize', 'Fund'];

  if (demoRunBtn && demoInput) {
    demoRunBtn.addEventListener('click', async () => {
      if (!demoInput.value.trim()) {
        demoInput.value = 'A SaaS that converts Figma URLs into Tailwind CSS code for $5/export';
      }

      demoRunBtn.disabled = true;
      demoRunBtn.innerHTML = '<span>Building...</span>';
      
      // Reset all stages before starting
      stageIds.forEach(id => {
        const stIcon = document.getElementById(`st${id}`);
        const logArea = document.getElementById(`log${id}`);
        if (stIcon) {
          stIcon.className = 'stage-status stage-status--waiting';
          stIcon.textContent = '○';
        }
        if (logArea) logArea.textContent = '';
      });
      document.getElementById('demoResult').style.display = 'none';

      try {
        const baseUrl = window.location.protocol === 'file:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
          ? 'http://localhost:8000/api/build' 
          : '/api/build';

        const response = await fetch(baseUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prompt: demoInput.value })
        });

        if (!response.ok) {
          throw new Error('Backend error: ' + response.statusText);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let currentStageId = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop(); 

          for (const part of parts) {
            const lines = part.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.substring(6));
                  
                  if (data.stage === 'Complete') {
                    demoRunBtn.innerHTML = '<span>Deployed ✦</span>';
                    const result = document.getElementById('demoResult');
                    result.style.display = 'block';
                    result.innerHTML = `
                      <h3 style="color: var(--accent-emerald); margin-bottom: 0.5rem">Live App Ready</h3>
                      <p style="color: var(--text-muted); font-family: var(--font-mono); font-size: 0.875rem">
                        URL: <a href="${data.url}" style="color: #fff" target="_blank">${data.url}</a><br>
                        Monetization: Active ($2.00/execution)<br>
                        Self-funding: Enabled
                      </p>
                    `;
                    if (currentStageId) {
                      const prevIcon = document.getElementById(`st${currentStageId}`);
                      if (prevIcon) {
                        prevIcon.className = 'stage-status stage-status--done';
                        prevIcon.textContent = '✓';
                      }
                    }
                  } else if (data.stage === 'Error') {
                    alert('Error: ' + data.log);
                    demoRunBtn.disabled = false;
                    demoRunBtn.innerHTML = '<span>Build It</span><span class="btn-icon">▶</span>';
                  } else {
                    if (currentStageId && currentStageId !== data.stage) {
                      const prevIcon = document.getElementById(`st${currentStageId}`);
                      if (prevIcon) {
                        prevIcon.className = 'stage-status stage-status--done';
                        prevIcon.textContent = '✓';
                      }
                    }
                    
                    currentStageId = data.stage;
                    const stIcon = document.getElementById(`st${currentStageId}`);
                    const logArea = document.getElementById(`log${currentStageId}`);
                    
                    if (stIcon) {
                      stIcon.className = 'stage-status stage-status--active';
                      stIcon.textContent = '⟳';
                    }
                    if (logArea) {
                      logArea.innerHTML += (logArea.innerHTML ? '<br>' : '') + data.log;
                    }
                  }
                } catch(e) {
                  console.error("Parse error on chunk:", line, e);
                }
              }
            }
          }
        }
      } catch (error) {
        console.error('Failed to run backend demo:', error);
        alert('Could not connect to the AutoSaaS Backend. Ensure the FastAPI server is running on localhost:8000.\n\nRun:\ncd backend\npip install -r requirements.txt\nuvicorn main:app --reload');
        demoRunBtn.disabled = false;
        demoRunBtn.innerHTML = '<span>Build It</span><span class="btn-icon">▶</span>';
      }
    });
  }
});
