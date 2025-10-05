// Home page JavaScript interactions

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;

  if (currentScroll > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  lastScroll = currentScroll;
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));

    if (target) {
      const offsetTop = target.offsetTop - 80; // Account for fixed navbar
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  });
});

// Animate elements on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe feature cards
document.querySelectorAll('.feature-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'all 0.6s ease';
  observer.observe(card);
});

// Observe steps
document.querySelectorAll('.step').forEach(step => {
  step.style.opacity = '0';
  step.style.transform = 'translateY(30px)';
  step.style.transition = 'all 0.6s ease';
  observer.observe(step);
});

// Counter animation for stats
const stats = document.querySelectorAll('.stat-number');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.animated) {
      const target = entry.target;
      const text = target.textContent;
      const number = parseInt(text);

      if (!isNaN(number)) {
        animateNumber(target, 0, number, 1000);
      }
      target.dataset.animated = 'true';
    }
  });
}, observerOptions);

stats.forEach(stat => statsObserver.observe(stat));

function animateNumber(element, start, end, duration) {
  const range = end - start;
  const increment = range / (duration / 16);
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if (current >= end) {
      element.textContent = end + (element.textContent.includes('+') ? '+' : '');
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(current) + (element.textContent.includes('+') ? '+' : '');
    }
  }, 16);
}

// Parallax effect for background orbs
window.addEventListener('scroll', () => {
  const scrolled = window.pageYOffset;
  const orbs = document.querySelectorAll('.gradient-orb');

  orbs.forEach((orb, index) => {
    const speed = 0.5 + (index * 0.2);
    orb.style.transform = `translate(-50%, -50%) translateY(${scrolled * speed}px)`;
  });
});

// ============================================
// 演示模块 (Demo Module)
// ============================================

const demoModal = document.getElementById('demoModal');
const openDemoBtn = document.getElementById('openDemoBtn');
const closeModalBtn = document.getElementById('closeModal');
const modalOverlay = document.querySelector('.modal-overlay');

// Mock demo data
const demoText = `决策可视化：让复杂决策一目了然

在现代商业环境中，决策者面临着前所未有的数据挑战。

第一章：决策的三个阶段

成功的决策通常包含三个关键阶段：信息收集、分析评估和决策执行。

第二章：可视化的力量

数据可视化能够将抽象的数字转化为直观的图形。`;

const mockChapters = [
  { title: 'Opening', duration: '0:10', content: '决策可视化：让复杂决策一目了然' },
  { title: '第一章：决策的三个阶段', duration: '0:45', content: '信息收集、分析评估...' },
  { title: '第二章：可视化的力量', duration: '0:40', content: '将数字转化为图形...' },
  { title: 'Conclusion', duration: '0:10', content: '感谢观看' }
];

let currentDemoStep = 1;
const totalDemoSteps = 3;

// Open demo modal
if (openDemoBtn) {
  openDemoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openDemoModal();
  });
}

// Close demo modal
if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeDemoModal);
}

if (modalOverlay) {
  modalOverlay.addEventListener('click', closeDemoModal);
}

// ESC key to close
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && demoModal && demoModal.style.display === 'flex') {
    closeDemoModal();
  }
});

function openDemoModal() {
  demoModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  currentDemoStep = 1;
  updateDemoStep();
  startTypingAnimation();
}

function closeDemoModal() {
  demoModal.style.display = 'none';
  document.body.style.overflow = '';
  resetDemo();
}

function resetDemo() {
  currentDemoStep = 1;
  document.querySelectorAll('.demo-step').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.demo-step')[0].classList.add('active');
  document.getElementById('typingText').textContent = '';
}

// Demo navigation
const prevBtn = document.getElementById('prevStep');
const nextBtn = document.getElementById('nextStep');

if (prevBtn) prevBtn.addEventListener('click', goToPrevDemoStep);
if (nextBtn) nextBtn.addEventListener('click', goToNextDemoStep);

// Step indicators
document.querySelectorAll('.demo-step-indicator').forEach((indicator, index) => {
  indicator.addEventListener('click', () => {
    goToDemoStep(index + 1);
  });
});

function goToNextDemoStep() {
  if (currentDemoStep < totalDemoSteps) {
    goToDemoStep(currentDemoStep + 1);
  }
}

function goToPrevDemoStep() {
  if (currentDemoStep > 1) {
    goToDemoStep(currentDemoStep - 1);
  }
}

function goToDemoStep(step) {
  currentDemoStep = step;
  updateDemoStep();

  if (step === 1) {
    startTypingAnimation();
  } else if (step === 2) {
    startAIAnalysis();
  } else if (step === 3) {
    resetVideoPlayer();
  }
}

function updateDemoStep() {
  // Update steps visibility
  document.querySelectorAll('.demo-step').forEach((s, i) => {
    s.classList.toggle('active', i === currentDemoStep - 1);
  });

  // Update indicators
  document.querySelectorAll('.demo-step-indicator').forEach((indicator, i) => {
    indicator.classList.toggle('active', i < currentDemoStep);
  });

  // Update buttons
  prevBtn.disabled = currentDemoStep === 1;
  nextBtn.disabled = currentDemoStep === totalDemoSteps;
}

// Step 1: Typing animation
function startTypingAnimation() {
  const typingTextElement = document.getElementById('typingText');
  if (!typingTextElement) return;

  typingTextElement.textContent = '';
  let charIndex = 0;

  function typeChar() {
    if (charIndex < demoText.length) {
      typingTextElement.textContent = demoText.substring(0, charIndex + 1);
      charIndex++;
      setTimeout(typeChar, 30);
    }
  }

  typeChar();
}

// Step 2: AI Analysis
function startAIAnalysis() {
  const aiLoading = document.getElementById('aiLoading');
  const mockAnalysis = document.getElementById('mockAnalysis');
  const chapterCards = document.getElementById('chapterCards');

  if (!aiLoading || !mockAnalysis || !chapterCards) return;

  // Show loading
  aiLoading.style.display = 'flex';
  mockAnalysis.style.display = 'none';

  // Simulate AI processing
  setTimeout(() => {
    aiLoading.style.display = 'none';
    mockAnalysis.style.display = 'grid';
    mockAnalysis.style.opacity = '0';
    mockAnalysis.style.transition = 'opacity 0.5s ease';

    setTimeout(() => {
      mockAnalysis.style.opacity = '1';
    }, 100);

    // Render chapters
    chapterCards.innerHTML = mockChapters.map((chapter, index) => `
      <div class="chapter-card" style="opacity: 0;">
        <h4>${chapter.title}</h4>
        <p>${chapter.content} · ${chapter.duration}</p>
      </div>
    `).join('');

    // Animate chapters
    const cards = chapterCards.querySelectorAll('.chapter-card');
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.style.animation = 'slideInLeft 0.5s ease forwards';
        card.style.opacity = '1';
      }, index * 150);
    });
  }, 2000);
}

// Step 3: Video player
const playBtn = document.getElementById('playBtn');
const playControlBtn = document.getElementById('playControlBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const progressFill = document.getElementById('progressFill');

let isPlaying = false;

function togglePlay() {
  isPlaying = !isPlaying;

  if (isPlaying) {
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
    progressFill.classList.add('playing');
    playBtn.style.display = 'none';

    setTimeout(() => {
      if (isPlaying) togglePlay();
    }, 10000);
  } else {
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    progressFill.classList.remove('playing');
    playBtn.style.display = 'flex';
  }
}

if (playBtn) playBtn.addEventListener('click', togglePlay);
if (playControlBtn) playControlBtn.addEventListener('click', togglePlay);

function resetVideoPlayer() {
  if (!playIcon || !pauseIcon || !progressFill || !playBtn) return;

  playIcon.style.display = 'block';
  pauseIcon.style.display = 'none';
  progressFill.classList.remove('playing');
  progressFill.style.width = '0%';
  playBtn.style.display = 'flex';
  isPlaying = false;
}

// Demo "开始创作" button - ensure it works
const demoStartBtn = document.getElementById('demoStartBtn');
if (demoStartBtn) {
  demoStartBtn.addEventListener('click', (e) => {
    // Allow the default link behavior
    // Just close the modal before navigation
    closeDemoModal();
  });
}
