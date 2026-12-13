// 1. MOBILE NAVIGATION
const menu = document.querySelector('.hamburger'),
      nav = document.querySelector('nav');

menu.onclick = () => {
    nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', nav.classList.contains('open'));
};

document.querySelectorAll('nav a').forEach(a => {
    a.onclick = () => nav.classList.remove('open');
});

// 2. HERO SLIDER
const slides = [...document.querySelectorAll('.slide')],
      number = document.querySelector('.slider strong');
let current = 0;

function changeSlide(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('show', i === current));
    number.textContent = String(current + 1).padStart(2, '0');
}

document.querySelector('.next').onclick = () => changeSlide(current + 1);
document.querySelector('.prev').onclick = () => changeSlide(current - 1);
setInterval(() => changeSlide(current + 1), 6500);

// 3. PROGRAMS SEARCH + CATEGORY FILTERING
const search = document.querySelector('#search'),
      cards = [...document.querySelectorAll('.card')],
      results = document.querySelector('#results'),
      filterBtns = [...document.querySelectorAll('.filter-btn')];

let activeCategory = 'all';

function filterPrograms() {
    const query = search.value.trim().toLowerCase();
    let count = 0;

    cards.forEach(card => {
        const matchesCat = activeCategory === 'all' || card.dataset.category === activeCategory;
        const matchesText = !query || card.dataset.search.includes(query) || card.textContent.toLowerCase().includes(query);
        const show = matchesCat && matchesText;
        card.classList.toggle('hidden', !show);
        if (show) count++;
    });

    if (query || activeCategory !== 'all') {
        results.textContent = `Showing ${count} offering${count === 1 ? '' : 's'}${query ? ` for “${search.value.trim()}”` : ''}.`;
    } else {
        results.textContent = '';
    }
}

filterBtns.forEach(btn => {
    btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.dataset.filter;
        filterPrograms();
    };
});

search.oninput = () => {
    filterPrograms();
    if (search.value.trim()) {
        document.querySelector('#services').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

// 4. INTERACTIVE WEEKLY SCHEDULE
const scheduleData = {
    'mon-tue': [
        { time: '07:00 AM', name: 'Sunrise Hatha & Breath', teacher: 'with Aarav Nair · Studio A' },
        { time: '10:30 AM', name: 'Gentle Flow', teacher: 'with Meera Rao · Studio B' },
        { time: '06:00 PM', name: 'Vinyasa Rhythm', teacher: 'with Kabir Sen · Studio A' }
    ],
    'wed-thu': [
        { time: '07:30 AM', name: 'Ashtanga Primary Series', teacher: 'with Kabir Sen · Studio A' },
        { time: '05:30 PM', name: 'Restorative Yin Yoga', teacher: 'with Meera Rao · Studio B' },
        { time: '07:00 PM', name: 'Guided Pranayama (Online)', teacher: 'with Aarav Nair · Live Zoom' }
    ],
    'fri-sat': [
        { time: '08:00 AM', name: 'Weekend Slow Flow', teacher: 'with Meera Rao · Sunlit Deck' },
        { time: '11:00 AM', name: 'Core & Balance Workshop', teacher: 'with Kabir Sen · Studio A' },
        { time: '05:00 PM', name: 'Sound Bath & Meditation', teacher: 'with Aarav Nair · Studio B' }
    ]
};

const scheduleList = document.querySelector('#schedule-list');
const dayTabs = [...document.querySelectorAll('.day-tab')];

function renderSchedule(dayKey) {
    scheduleList.innerHTML = scheduleData[dayKey].map(item => `
        <div class="schedule-row">
            <span class="schedule-time">${item.time}</span>
            <span class="schedule-class">${item.name}</span>
            <span class="schedule-teacher">${item.teacher}</span>
            <button class="book-btn" onclick="openQuickBooking('${item.name} (${item.time})')">Reserve Spot →</button>
        </div>
    `).join('');
}

dayTabs.forEach(tab => {
    tab.onclick = () => {
        dayTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderSchedule(tab.dataset.day);
    };
});
renderSchedule('mon-tue');

// 5. GUIDED BOX BREATHING TIMER (4-4-4)
const breatheBtn = document.querySelector('#breathe-toggle'),
      breatheCircle = document.querySelector('#breathe-circle'),
      breatheText = document.querySelector('#breathe-text'),
      breatheTimer = document.querySelector('#breathe-timer'),
      cyclesEl = document.querySelector('#breathe-cycles strong');

let breathing = false, breatheInterval = null, cycles = 0;

breatheBtn.onclick = () => {
    if (breathing) {
        clearInterval(breatheInterval);
        breathing = false;
        breatheBtn.textContent = 'Start Session';
        breatheText.textContent = 'Ready';
        breatheTimer.textContent = '4s';
        breatheCircle.className = 'breathe-circle';
        return;
    }

    breathing = true;
    breatheBtn.textContent = 'Stop Session';
    const phases = [
        { label: 'Inhale', cls: 'breathe-circle expand' },
        { label: 'Hold', cls: 'breathe-circle hold' },
        { label: 'Exhale', cls: 'breathe-circle' }
    ];
    let phaseIdx = 0, sec = 4;

    function tick() {
        breatheText.textContent = phases[phaseIdx].label;
        breatheCircle.className = phases[phaseIdx].cls;
        breatheTimer.textContent = `${sec}s`;
        sec--;

        if (sec < 0) {
            sec = 4;
            phaseIdx = (phaseIdx + 1) % phases.length;
            if (phaseIdx === 0) {
                cycles++;
                cyclesEl.textContent = cycles;
            }
        }
    }
    tick();
    breatheInterval = setInterval(tick, 1000);
};

// 6. BOOKING MODAL & LOCALSTORAGE PERSISTENCE
const modal = document.querySelector('#booking-modal'),
      modalTitle = document.querySelector('#modal-title'),
      modalLevel = document.querySelector('#modal-level'),
      modalDesc = document.querySelector('#modal-desc'),
      modalPrice = document.querySelector('#modal-price'),
      bookingForm = document.querySelector('#booking-form'),
      bookingFeedback = document.querySelector('#booking-feedback');

function openModal({ title, price, level, desc }) {
    modalTitle.textContent = title;
    modalPrice.textContent = price;
    modalLevel.textContent = level;
    modalDesc.textContent = desc;
    bookingFeedback.textContent = '';
    modal.hidden = false;
}

window.openQuickBooking = (sessionName) => {
    openModal({
        title: sessionName,
        price: 'Drop-in ₹650 / Member Free',
        level: 'Weekly Studio Session',
        desc: 'Reserve your mat in advance. Please arrive 10 minutes early to settle in.'
    });
};

document.querySelectorAll('.card .book-btn').forEach(btn => {
    btn.onclick = () => openModal(btn.dataset);
});

document.querySelector('.modal-close').onclick = () => modal.hidden = true;
modal.onclick = e => { if (e.target === modal) modal.hidden = true; };

function renderSavedBookings() {
    const saved = JSON.parse(localStorage.getItem('sereneBookings') || '[]');
    const box = document.querySelector('#saved-bookings-box');
    const list = document.querySelector('#saved-bookings-list');
    if (saved.length) {
        box.hidden = false;
        list.innerHTML = saved.map(b => `<li><strong>${b.program}</strong> — ${b.slot} (${b.name})</li>`).join('');
    }
}
renderSavedBookings();

bookingForm.onsubmit = e => {
    e.preventDefault();
    const name = document.querySelector('#book-name').value.trim();
    const slot = document.querySelector('#book-slot').value;
    if (name.length < 2) {
        bookingFeedback.className = '';
        bookingFeedback.textContent = 'Please enter a valid name.';
        return;
    }
    const saved = JSON.parse(localStorage.getItem('sereneBookings') || '[]');
    saved.unshift({ program: modalTitle.textContent, slot, name });
    localStorage.setItem('sereneBookings', JSON.stringify(saved.slice(0, 4)));
    renderSavedBookings();

    bookingFeedback.className = 'success';
    bookingFeedback.textContent = `Spot reserved for ${name}! Check Contact section for saved bookings.`;
    bookingForm.reset();
};

// 7. GALLERY LIGHTBOX WITH NEXT / PREV
const box = document.querySelector('#lightbox'),
      boxImg = box.querySelector('img'),
      boxCap = document.querySelector('#lb-caption'),
      galleryBtns = [...document.querySelectorAll('.grid button')];
let lbIndex = 0;

function showLightbox(idx) {
    lbIndex = (idx + galleryBtns.length) % galleryBtns.length;
    const img = galleryBtns[lbIndex].querySelector('img');
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    boxCap.textContent = `${img.alt} (${lbIndex + 1} / ${galleryBtns.length})`;
    box.hidden = false;
}

galleryBtns.forEach((btn, i) => btn.onclick = () => showLightbox(i));
document.querySelector('.lb-prev').onclick = () => showLightbox(lbIndex - 1);
document.querySelector('.lb-next').onclick = () => showLightbox(lbIndex + 1);
document.querySelector('.lb-close').onclick = () => box.hidden = true;
box.onclick = e => { if (e.target === box) box.hidden = true; };

document.onkeydown = e => {
    if (e.key === 'Escape') {
        box.hidden = true;
        modal.hidden = true;
    }
    if (!box.hidden && e.key === 'ArrowRight') showLightbox(lbIndex + 1);
    if (!box.hidden && e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
};

// 8. CONTACT FORM -> SENDS DIRECTLY TO b251412@skit.ac.in VIA EMAILJS
const RECIPIENT_EMAIL = 'b251412@skit.ac.in';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

if (typeof emailjs !== 'undefined') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

const form = document.querySelector('#form'),
      msg = document.querySelector('#message'),
      submitBtn = form ? form.querySelector('button[type="submit"]') : null;

if (form) {
    form.onsubmit = async (e) => {
        e.preventDefault();

        const d = Object.fromEntries(new FormData(form));
        const senderName = (d.name || '').trim();
        const senderEmail = (d.email || '').trim();
        const subjectText = (d.subject || '').trim();
        const messageText = (d.message || '').trim();

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail);

        if (senderName.length < 2 || !emailValid || subjectText.length < 3 || messageText.length < 10) {
            msg.className = '';
            msg.textContent = 'Please complete each field with a valid name, email, subject, and message (at least 10 characters).';
            return;
        }

        if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY' || EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID' || EMAILJS_TEMPLATE_ID === 'YOUR_TEMPLATE_ID') {
            msg.className = '';
            msg.textContent = `Setup pending: Please add your EmailJS keys in script.js to deliver messages to ${RECIPIENT_EMAIL}.`;
            return;
        }

        msg.className = '';
        msg.textContent = `Sending message to ${RECIPIENT_EMAIL}…`;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending…';
        }

        const templateParams = {
            to_email: RECIPIENT_EMAIL,
            from_name: senderName,
            reply_to: senderEmail,
            subject: subjectText,
            message: messageText
        };

        try {
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
            msg.className = 'success';
            msg.textContent = `Thank you! Your message has been sent to ${RECIPIENT_EMAIL}.`;
            form.reset();
        } catch (err) {
            console.error('Email delivery error:', err);
            msg.className = '';
            msg.textContent = 'Failed to send email. Please check your EmailJS Service/Template IDs and internet connection.';
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Send message →';
            }
        }
    };
}
