document.addEventListener('DOMContentLoaded', () => {
  
  // 1. TYPING TEXT EFFECT (HERO)
  const typingElement = document.querySelector('.typing-text');
  if (typingElement) {
    const words = JSON.parse(typingElement.getAttribute('data-words') || '["IIT-JEE", "NEET", "UPSC", "SSC & Banking"]');
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let delay = 150;

    function type() {
      const currentWord = words[wordIndex];
      if (isDeleting) {
        typingElement.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        delay = 60;
      } else {
        typingElement.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        delay = 120;
      }

      if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        delay = 1800; // Pause at end of word
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 500; // Pause before starting next word
      }

      setTimeout(type, delay);
    }
    
    // Start typing loop
    setTimeout(type, 1000);
  }

  // 2. EXAM COUNTDOWN TIMER
  const timerElement = document.getElementById('exam-countdown');
  if (timerElement) {
    // Set target date (e.g. 120 days from now)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 120);
    targetDate.setHours(9, 0, 0, 0); // 9:00 AM

    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');

    function updateCountdown() {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        timerElement.innerHTML = "<div class='countdown-title'>Exam Begun!</div>";
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
      if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // 3. SCROLL COUNTERS
  const counterElements = document.querySelectorAll('.stat-counter');
  if (counterElements.length > 0) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target') || '0', 10);
          const duration = 2000; // 2 seconds
          const stepTime = 30;
          const totalSteps = duration / stepTime;
          let currentStep = 0;

          const interval = setInterval(() => {
            currentStep++;
            const progress = currentStep / totalSteps;
            // Ease out function
            const easeVal = Math.round(target * (1 - Math.pow(1 - progress, 3)));
            
            el.textContent = easeVal.toLocaleString();

            if (currentStep >= totalSteps) {
              el.textContent = target.toLocaleString() + (el.getAttribute('data-suffix') || '');
              clearInterval(interval);
            }
          }, stepTime);

          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counterElements.forEach(el => counterObserver.observe(el));
  }

  // 4. MOUSE MOVE PARALLAX EFFECTS ON HERO VISUAL WIDGETS
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) {
    const floatingWidgets = document.querySelectorAll('.floating-widget');
    
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      floatingWidgets.forEach((widget, index) => {
        const speed = (index + 1) * 0.05;
        widget.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });
    });

    // Reset positions on mouse leave
    heroVisual.addEventListener('mouseleave', () => {
      floatingWidgets.forEach(widget => {
        widget.style.transform = 'translate(0px, 0px)';
      });
    });
  }

  // 5. INTERACTIVE MOUSE CANVAS DOTS DRAWING (HERO BACKGROUND overlay)
  const heroSection = document.querySelector('.hero');
  if (heroSection) {
    const overlay = document.createElement('canvas');
    overlay.className = 'hero-svg-overlay';
    heroSection.appendChild(overlay);

    const ctx = overlay.getContext('2d');
    let width = overlay.width = heroSection.clientWidth;
    let height = overlay.height = heroSection.clientHeight;

    // Handle Resize
    window.addEventListener('resize', () => {
      width = overlay.width = heroSection.clientWidth;
      height = overlay.height = heroSection.clientHeight;
    });

    const particles = [];
    const maxParticles = 60;

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.alpha = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
          this.reset();
        }
      }
      draw() {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(6, 182, 212, ${this.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#06b6d4';
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Particle());
    }

    let mouseX = null;
    let mouseY = null;

    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });

    heroSection.addEventListener('mouseleave', () => {
      mouseX = null;
      mouseY = null;
    });

    function animate() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      // Draw lines between close particles and mouse
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.15 * (1 - dist / 100)})`;
            ctx.stroke();
          }
        }

        if (mouseX !== null && mouseY !== null) {
          const dx = particles[i].x - mouseX;
          const dy = particles[i].y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouseX, mouseY);
            ctx.strokeStyle = `rgba(124, 58, 237, ${0.25 * (1 - dist / 150)})`;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    }

    animate();
  }
});
