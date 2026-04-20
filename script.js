// ===== PARTICLES =====
    const particleContainer = document.getElementById('particles');
    for (let i = 0; i < 25; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDuration = (8 + Math.random() * 12) + 's';
        p.style.animationDelay = (Math.random() * 10) + 's';
        p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
        particleContainer.appendChild(p);
    }

    // ===== COUNTER ANIMATION =====
    function animateCounter(el, target, suffix) {
        const duration = 1800;
        const start = performance.now();
        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(ease * target) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // ===== INTERSECTION OBSERVER =====
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Counters
                entry.target.querySelectorAll('[data-count]').forEach(el => {
                    animateCounter(el, parseInt(el.dataset.count), el.dataset.suffix || '');
                });
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });

    document.querySelectorAll('.fade-in, .stat-card, .achievement-card, .lifestyle-card, .gallery-item, .timeline-item').forEach(el => {
        io.observe(el);
    });

    // Hero counter on load
    setTimeout(() => {
        document.querySelectorAll('.hero-stat-num[data-count]').forEach(el => {
            animateCounter(el, parseInt(el.dataset.count), el.dataset.suffix || '');
        });
    }, 1200);

    // ===== NAV =====
    function toggleMenu() {
        document.getElementById('nav-menu').classList.toggle('open');
    }

    // ===== GALLERY / LIGHTBOX =====
    function openLightbox(src) {
        document.getElementById('lightbox-img').src = src;
        document.getElementById('lightbox').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox(e) {
        if (!e || e.target === document.getElementById('lightbox') || e.target.classList.contains('lightbox-close')) {
            document.getElementById('lightbox').classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox({ target: document.getElementById('lightbox') }); });

    // ===== QUIZ =====
    let qCurrent = 0, qScore = 0, qTimer = null, qTimeLeft = 15, qAnswered = false;
    const questions = document.querySelectorAll('.quiz-question');
    const totalQ = questions.length;
    const feedbacks = ["Correct! Ronaldo signed for Man Utd in August 2003.",
        "He won in 2008, 2013, 2014, 2016, and 2017.",
        "SIUUUU! The iconic jump + roar that fans worldwide love.",
        "1 with Man Utd (2008) + 4 with Real Madrid.",
        "Signed for Real Madrid in June 2009 for a then-world record £80m."];
    const wrongFeedbacks = ["Not quite — it was 2003.", "5 Ballon d'Ors! 2008, 2013, 2014, 2016, 2017.",
        "It's the SIUUU! The famous jump and roar.", "5 times total — 1 with Utd, 4 with Real.", "It was 2009 — for a record £80 million!"];

    document.getElementById('q-total').textContent = totalQ;

    function startTimer() {
        clearInterval(qTimer);
        qTimeLeft = 15;
        const timerEl = document.getElementById('quiz-timer');
        timerEl.textContent = qTimeLeft;
        timerEl.classList.remove('danger');
        qTimer = setInterval(() => {
            qTimeLeft--;
            timerEl.textContent = qTimeLeft;
            if (qTimeLeft <= 5) timerEl.classList.add('danger');
            if (qTimeLeft <= 0) {
                clearInterval(qTimer);
                if (!qAnswered) {
                    autoFail();
                }
            }
        }, 1000);
    }

    function autoFail() {
        qAnswered = true;
        const currentQ = questions[qCurrent];
        const fb = currentQ.querySelector('.quiz-feedback');
        fb.textContent = "⏰ Time's up! " + wrongFeedbacks[qCurrent];
        fb.className = 'quiz-feedback show wrong-fb';
        currentQ.querySelectorAll('.quiz-option').forEach(o => o.setAttribute('disabled', true));
    }

    function pickAnswer(el, correct) {
        if (qAnswered) return;
        qAnswered = true;
        clearInterval(qTimer);
        const currentQ = questions[qCurrent];
        currentQ.querySelectorAll('.quiz-option').forEach(o => o.setAttribute('disabled', true));
        const fb = currentQ.querySelector('.quiz-feedback');

        if (correct) {
            el.classList.add('correct');
            qScore++;
            fb.textContent = '✓ ' + feedbacks[qCurrent];
            fb.className = 'quiz-feedback show correct-fb';
        } else {
            el.classList.add('incorrect');
            fb.textContent = '✗ ' + wrongFeedbacks[qCurrent];
            fb.className = 'quiz-feedback show wrong-fb';
        }

        const nextBtn = document.getElementById('q-next-btn');
        nextBtn.textContent = qCurrent < totalQ - 1 ? 'Next Question →' : 'See My Score →';
    }

    function nextQ() {
        if (!qAnswered) {
            document.getElementById('q-next-btn').style.animation = 'pulse 0.3s ease';
            setTimeout(() => document.getElementById('q-next-btn').style.animation = '', 300);
            return;
        }

        if (qCurrent < totalQ - 1) {
            questions[qCurrent].classList.remove('active');
            qCurrent++;
            questions[qCurrent].classList.add('active');
            document.getElementById('q-current').textContent = qCurrent + 1;
            document.getElementById('q-progress').style.width = ((qCurrent + 1) / totalQ * 100) + '%';
            qAnswered = false;
            startTimer();
        } else {
            showResult();
        }
    }

    function showResult() {
        clearInterval(qTimer);
        document.getElementById('quiz-game').style.display = 'none';
        const result = document.getElementById('quiz-result');
        result.classList.add('active');
        document.getElementById('result-score').textContent = qScore + '/' + totalQ;

        const msgs = ['📚 Keep learning! Watch more CR7 highlights!', '👍 Good job! You know some CR7!', '⭐ Impressive! You\'re a real fan!', '🔥 Outstanding! CR7 would be proud!', '🏆 PERFECT! You\'re a CR7 legend!'];
        const emojis = ['😅', '👍', '🌟', '🔥', '🏆'];
        document.getElementById('result-msg').textContent = msgs[qScore];
        document.getElementById('result-emoji').textContent = emojis[qScore];
    }

    function restartQ() {
        qCurrent = 0; qScore = 0; qAnswered = false;
        questions.forEach((q, i) => {
            q.classList.toggle('active', i === 0);
            q.querySelectorAll('.quiz-option').forEach(o => {
                o.classList.remove('correct', 'incorrect');
                o.removeAttribute('disabled');
            });
            const fb = q.querySelector('.quiz-feedback');
            fb.className = 'quiz-feedback';
        });
        document.getElementById('quiz-game').style.display = 'block';
        document.getElementById('quiz-result').classList.remove('active');
        document.getElementById('q-current').textContent = 1;
        document.getElementById('q-progress').style.width = '20%';
        document.getElementById('q-next-btn').textContent = 'Next Question →';
        document.getElementById('quiz-timer').classList.remove('danger');
        startTimer();
    }

    function startQuiz() {
        document.getElementById('quiz-intro').style.display = 'none';
        document.getElementById('quiz-game').style.display = 'block';
        startTimer();
    }
    // ===== FAN WALL =====
    const defaultMessages = [
        "CR7 is the GOAT because he never gave up, even when everyone doubted him!",
        "Watching him score that bicycle kick vs Juventus gave me chills. Pure genius.",
        "From Madeira to the world — the greatest journey in football history! 🐐",
        "The SIUUU celebration is the most iconic thing in football. Period."
    ];

    const fanContainer = document.getElementById('fan-messages');

    defaultMessages.forEach(msg => addFanMsg(msg, false));

    function addFanMsg(text, animate = true) {
        const div = document.createElement('div');
        div.className = 'fan-msg';
        div.innerHTML = `<span class="fan-msg-icon">⚽</span><span>${text}</span>`;
        if (!animate) div.style.animation = 'none';
        fanContainer.prepend(div);
    }

    function postFanMsg() {
        const input = document.getElementById('fan-input');
        const text = input.value.trim();
        if (!text) return;
        addFanMsg(text);
        input.value = '';
    }

    document.getElementById('fan-input').addEventListener('keydown', e => {
        if (e.key === 'Enter') postFanMsg();
    });

    // ===== DID YOU KNOW =====
    const dykFacts = [
        "Ronaldo has a body fat percentage of just 7% — lower than most professional athletes.",
        "He became the first player to score in 5 different World Cups.",
        "Ronaldo sleeps 5 times a day in 90-minute cycles instead of one 8-hour stretch.",
        "His right leg is insured for €100 million.",
        "He was sent off on his international debut for Portugal in 2002.",
        "Ronaldo scored his 900th career goal faster than any player in history.",
        "He has more Instagram followers than any other human being on the planet."
    ];

    let dykIndex = 0;
    const dykEl = document.getElementById('dyk-fact');
    const dykDots = document.getElementById('dyk-dots');

    dykFacts.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'dyk-dot' + (i === 0 ? ' active' : '');
        dot.onclick = () => showDyk(i);
        dykDots.appendChild(dot);
    });

    function showDyk(idx) {
        dykIndex = idx;
        dykEl.style.opacity = '0';
        setTimeout(() => {
            dykEl.textContent = dykFacts[idx];
            dykEl.style.opacity = '1';
        }, 300);
        document.querySelectorAll('.dyk-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
    }

    showDyk(0);
    setInterval(() => showDyk((dykIndex + 1) % dykFacts.length), 7500);