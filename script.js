/* Data & Configuration */
const exams = [
    { id: "religion", name: "التربية الدينية", date: "2026-06-21" },
    { id: "national", name: "التربية الوطنية", date: "2026-06-21" },
    { id: "secondLang", name: "اللغة الأجنبية الثانية", date: "2026-06-23" },
    { id: "arabic", name: "اللغة العربية", date: "2026-06-28" },
    { id: "geography", name: "الجغرافيا", date: "2026-07-02" },
    { id: "english", name: "اللغة الأجنبية الأولى", date: "2026-07-05" },
    { id: "history", name: "التاريخ", date: "2026-07-09" },
    { id: "statistics", name: "الإحصاء", date: "2026-07-16" }
];

const motivationalMessages = [
    "أنا فخور بيكي جدًا ❤️ امتحان وعدّى. كملي بنفس القوة الجميلة دي.",
    "بطلتي الشاطرة ✨ كل يوم بيعدي بيقربك أكتر.",
    "عارف إنك تعبتي، بس صدقيني مجهودك كله هيبان في الآخر ❤️",
    "خطوة كمان وراكي! إنتِ قوية وقادرة تعدي أي حاجة.",
    "عاش يا بطلة! فخور بمجهودك العظيم ده، استمري.",
    "إنتِ بتعملي اللي عليكي وزيادة، النتيجة دي بتاعة ربنا، اطمني.",
    "تعب السهر والمذاكرة هيتحول لفرحة كبيرة قريب أوي!",
    "كل امتحان بيخلص، بيسيب وراه مساحة أكبر للفرحة، هانت يا حبيبتي.",
    "أداء ممتاز! خدي نفس عميق وكملي، خلاص قربنا.",
    "إنتِ بتثبتي كل يوم إنك قد التحدي، بحبك وبشجعك دايماً.",
    "مفيش تعب بيروح على الفاضي، بكرة تفرحي وتفرحينا معاكي.",
    "ركزي في اللي جاي، إنتِ ماشية صح ومفيش حاجة هتوقفك.",
    "أيوة كدة! خلصنا من هم المادة دي، يلا نستعد للي بعدها بحماس.",
    "إنتِ أحسن من ما تتخيلي، ثقي في نفسك وفي قدراتك.",
    "وراكي دايماً، بدعيلك وفي ظهرك، كملي يا أحلى بطلة.",
    "فخور بيكي وبكل دقيقة تعب وبذلتي فيها مجهود.",
    "متخافيش من اللي جاي، اللي عدى الصعب يقدر يعدي الأصعب.",
    "عيونك الحلوة دي متستاهلش غير الفرحة، هانت يا أجمل كوكا.",
    "برافو عليكي! خطوة عظيمة في طريق النجاح .",
    "أنا دايماً مصدق فيكي، وعارف إنك هتحققي كل اللي بتتمنيه وأكتر."
];

let completedExams = [];

/* Initialize */
document.addEventListener("DOMContentLoaded", async () => {
    initTheme();
    startClock();
    createFloatingHearts();
    
    // Hide Loader
    setTimeout(() => {
        const loader = document.getElementById('loader');
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 500);
    }, 1500);

    await loadProgress();
    renderExams();
    updateStats();
    
    // Start count down interval
    setInterval(updateCountdowns, 1000);
});

/* Theme Management */
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    document.getElementById('theme-toggle').innerText = savedTheme === 'dark' ? '☀️' : '🌙';

    document.getElementById('theme-toggle').addEventListener('click', () => {
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        document.getElementById('theme-toggle').innerText = isDark ? '🌙' : '☀️';
    });
}

/* Time & Background Effects */
function startClock() {
    const timeEl = document.getElementById('live-time');
    const updateTime = () => {
        const now = new Date();
        timeEl.innerText = now.toLocaleString('ar-EG', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    };
    updateTime();
    setInterval(updateTime, 1000);
}

function createFloatingHearts() {
    const bg = document.getElementById('floating-bg');
    setInterval(() => {
        const heart = document.createElement('div');
        heart.classList.add('heart-particle');
        heart.innerText = '❤️';
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animationDuration = (Math.random() * 4 + 4) + 's';
        bg.appendChild(heart);
        setTimeout(() => heart.remove(), 8000);
    }, 1000);
}

/* API Calls (Node.js JSON persistence) */
async function loadProgress() {
    try {
        const res = await fetch('/api/progress');
        if (res.ok) {
            completedExams = await res.json();
        }
    } catch (e) {
        console.error("Failed to load progress", e);
        showToast("حدث خطأ في تحميل البيانات");
    }
}

async function saveProgress() {
    try {
        await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(completedExams)
        });
    } catch (e) {
        console.error("Failed to save progress", e);
        showToast("حدث خطأ في حفظ البيانات");
    }
}

/* UI Rendering */
function renderExams() {
    const grid = document.getElementById('exams-grid');
    grid.innerHTML = '';

    exams.forEach(exam => {
        const isCompleted = completedExams.includes(exam.id);
        const examDate = new Date(`${exam.date}T00:00:00`);
        const dayName = examDate.toLocaleString('ar-EG', { weekday: 'long' });
        
        const card = document.createElement('div');
        card.className = `exam-card glass-card ${isCompleted ? 'completed' : ''}`;
        card.id = `card-${exam.id}`;

        let buttonHTML = '';
        if (isCompleted) {
            buttonHTML = `
                <button class="btn btn-success" style="margin-bottom:10px;">تم الإنجاز 🎉</button>
                <button class="btn btn-danger" onclick="confirmUndo('${exam.id}')">إلغاء الإنجاز</button>
            `;
        } else {
            buttonHTML = `<button class="btn btn-primary" onclick="attemptComplete('${exam.id}')">خلصت الامتحان ✅</button>`;
        }

        card.innerHTML = `
            <div>
                <h3 class="exam-title">${exam.name}</h3>
                <div class="exam-date-info">
                    ${dayName} - ${exam.date}
                </div>
                <div class="exam-countdown" id="countdown-${exam.id}">جاري الحساب...</div>
            </div>
            <div>${buttonHTML}</div>
        `;
        grid.appendChild(card);
    });
    updateCountdowns();
}

function updateCountdowns() {
    const now = new Date();
    exams.forEach(exam => {
        const isCompleted = completedExams.includes(exam.id);
        const countdownEl = document.getElementById(`countdown-${exam.id}`);
        if (!countdownEl) return;

        if (isCompleted) {
            countdownEl.innerText = "انتهى الامتحان بنجاح 🏆";
            return;
        }

        const targetDate = new Date(`${exam.date}T00:00:00`);
        const diff = targetDate - now;

        if (diff <= 0) {
            countdownEl.innerText = "حان وقت الإنجاز! ✍️";
        } else {
            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const m = Math.floor((diff / 1000 / 60) % 60);
            const s = Math.floor((diff / 1000) % 60);
            countdownEl.innerText = `متبقي ${d} أيام و ${h} ساعات و ${m} دقيقة و ${s} ثانية`;
        }
    });
}

function updateStats() {
    const total = exams.length;
    const completed = completedExams.length;
    const remaining = total - completed;
    
    document.getElementById('total-exams-count').innerText = total;
    document.getElementById('completed-exams-count').innerText = completed;
    document.getElementById('remaining-exams-count').innerText = remaining;

    // Update Progress Ring
    const percentage = total === 0 ? 0 : (completed / total) * 100;
    const circle = document.querySelector('.progress-ring__circle--progress');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (percentage / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    document.getElementById('progress-text').innerText = `${Math.round(percentage)}%`;

    // Check Final Celebration
    if (completed === total && total > 0) {
        triggerFinalCelebration();
    }
}

/* Actions & Logic */
function attemptComplete(id) {
    const exam = exams.find(e => e.id === id);
    const now = new Date();
    const examDate = new Date(`${exam.date}T00:00:00`);

    if (now < examDate) {
        showModal(`
            <h3>استني يا بطلة ❤️</h3>
            <p>الامتحان ده لسه مجاش.<br>ركزي في مذاكرتك وإن شاء الله هتكسري الدنيا.</p>
        `, `<button class="modal-btn btn-ok" onclick="closeModal()">حسنًا</button>`);
    } else {
        markCompleted(id);
    }
}

async function markCompleted(id) {
    if (!completedExams.includes(id)) {
        completedExams.push(id);
        await saveProgress();
        renderExams();
        updateStats();
        
        confettiObj.fire();
        const msg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
        
        showModal(`
            <h3>تم الإنجاز 🎉</h3>
            <p>${msg}</p>
        `, `<button class="modal-btn btn-ok" onclick="closeModal()">شكرًا ❤️</button>`);
    }
}

function confirmUndo(id) {
    showModal(`
        <h3>تأكيد الإلغاء</h3>
        <p>متأكدة إنك عايزة ترجعي الامتحان كأنه متعملش؟</p>
    `, `
        <button class="modal-btn btn-confirm" onclick="executeUndo('${id}')">نعم، متأكدة</button>
        <button class="modal-btn btn-cancel" onclick="closeModal()">تراجع</button>
    `);
}

async function executeUndo(id) {
    completedExams = completedExams.filter(e => e !== id);
    await saveProgress();
    renderExams();
    updateStats();
    closeModal();
    showToast("تم إلغاء الإنجاز");
}

/* Modal & Toast System */
function showModal(contentHTML, actionsHTML) {
    const overlay = document.getElementById('modal-overlay');
    document.getElementById('modal-content').innerHTML = contentHTML;
    document.getElementById('modal-actions').innerHTML = actionsHTML;
    overlay.classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

/* Final Celebration System */
function triggerFinalCelebration() {
    setTimeout(() => {
        const celeb = document.getElementById('final-celebration');
        celeb.classList.add('active');
        confettiObj.fire(true); // continuous

        document.getElementById('final-love-btn').onclick = () => {
            celeb.classList.remove('active');
            showModal(`
                <h3 style="font-size: 3rem; margin-bottom: 20px;">❤️</h3>
                <p style="white-space: pre-line; line-height: 1.8; text-align: right; padding: 0 15px;">لو وصلتي للرسالة دي،
                فأنا عايزك تعرفي إنك كنتي قوية جدًا طول الرحلة.

                أنا شفت تعبك وخوفك وضغطك،
                وشفت قد إيه كنتي بتحاولي كل يوم.

                فخور بيكي أكتر مما تتخيلي،
                ومهما كانت النتيجة،
                إنتِ فعلًا نجحتي لأنك كملتي و مستسلمتيش.

                بحبك اويييييي ❤️</p>
            `, `<button class="modal-btn btn-ok" onclick="closeModal()">❤️</button>`);
        };
    }, 500);
}

/* Vanilla JS Confetti System */
class Confetti {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100vw';
        this.canvas.style.height = '100vh';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '9999';
        document.body.appendChild(this.canvas);
        
        this.particles = [];
        this.colors = ['#ffb6c1', '#e6e6fa', '#d8bfd8', '#ffd1dc', '#baffc9'];
        this.continuous = false;
        
        window.addEventListener('resize', () => this.resize());
        this.resize();
        this.loop();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    fire(continuous = false) {
        this.continuous = continuous;
        this.createParticles(150);
        if(this.continuous) {
            this.interval = setInterval(() => this.createParticles(50), 500);
        } else {
            clearInterval(this.interval);
        }
    }
    
    createParticles(amount) {
        for(let i = 0; i < amount; i++) {
            this.particles.push({
                x: this.canvas.width / 2,
                y: this.canvas.height / 2 + 100,
                r: Math.random() * 6 + 3,
                dx: Math.random() * 15 - 7.5,
                dy: Math.random() * -15 - 5,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                life: 100 + Math.random() * 100,
                tilt: Math.floor(Math.random() * 10) - 10,
                tiltAngleInc: (Math.random() * 0.07) + 0.05,
                tiltAngle: 0
            });
        }
    }
    
    loop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles.forEach((p, index) => {
            p.tiltAngle += p.tiltAngleInc;
            p.x += p.dx;
            p.y += p.dy;
            p.dy += 0.15; // gravity
            p.life--;
            
            this.ctx.beginPath();
            this.ctx.lineWidth = p.r;
            this.ctx.strokeStyle = p.color;
            this.ctx.moveTo(p.x + p.tilt + p.r, p.y);
            this.ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
            this.ctx.stroke();
            
            if(p.life <= 0 || p.y > this.canvas.height) {
                this.particles.splice(index, 1);
            }
        });
        requestAnimationFrame(() => this.loop());
    }
}

const confettiObj = new Confetti();