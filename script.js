// -----------------------------------
// Konfigurasi Global & Variabel
// -----------------------------------

const STUDENT_KEY = 'siswaDiary_student';
const JOURNAL_KEY = 'siswaDiary_journals';
const GURU_PASSWORD = 'guru123'; // Sandi Guru

let studentData = {};
let journals = [];
let isEditing = false;
let editId = null;

// Moods dan Motivasi (3. Mood)
const moods = {
    'happy': { emoji: '😊', label: 'Senang', color: '#68d391', motivation: 'Hebat! Pertahankan semangat positif ini. Dunia cerah karenamu.' },
    'calm': { emoji: '😌', label: 'Tenang', color: '#4fd1c5', motivation: 'Kedamaian adalah kekuatan. Nikmati ketenangan dan fokus pada tujuanmu.' },
    'sad': { emoji: '😢', label: 'Sedih', color: '#fc8181', motivation: 'Tak apa untuk merasa sedih. Ingat, setelah badai selalu ada pelangi. Besok adalah hari baru!' },
    'tired': { emoji: '😴', label: 'Lelah', color: '#a0aec0', motivation: 'Istirahat itu penting. Ambil waktu sejenak, pulihkan energimu, lalu bangkit lagi!' },
    'angry': { emoji: '😡', label: 'Marah', color: '#e53e3e', motivation: 'Jadikan amarah sebagai bahan bakar, bukan api yang membakar. Salurkan energi itu untuk hal positif.' }
};

// -----------------------------------
// 1. Login Sederhana (tanpa backend — hanya simulasi)
// -----------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cek LocalStorage
    const storedStudent = localStorage.getItem(STUDENT_KEY);
    if (storedStudent) {
        studentData = JSON.parse(storedStudent);
        journals = JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]');
        showApp();
    } else {
        showLogin();
    }
    
    // Setup event listeners
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Inisialisasi Pilihan Mood
    renderMoodSelector();

    // Setup Dark Mode
    setupDarkModeToggle();

    // Navigasi Menu
    setupNavigationView();
});

function handleLogin(e) {
    e.preventDefault();
    const name = document.getElementById('student-name').value.trim();
    const studentClass = document.getElementById('student-class').value.trim();
    
    if (name && studentClass) {
        studentData = { name, studentClass };
        localStorage.setItem(STUDENT_KEY, JSON.stringify(studentData));
        journals = JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]');
        showApp();
    }
}

function handleLogout() {
    localStorage.removeItem(STUDENT_KEY);
    // Data jurnal tetap disimpan, data siswa yang login tidak dihapus    studentData = {};
    showLogin();
}

function showLogin() {
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('login-page').style.display = 'flex';
}

function showApp() {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('main-app').style.display = 'flex';
    updateDashboard();
    renderJournalList();
    renderMoodFilterOptions();
    // Default view ke Dashboard
    showView('dashboard-view');
}

function showView(viewId) {
    document.querySelectorAll('.content-view').forEach(view => view.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');

    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector(`[data-target="${viewId}"]`).classList.add('active');
    
    // Pastikan grafik di-render/di-update saat pindah ke Dashboard
    if (viewId === 'dashboard-view') {
        renderMoodChart();
    } else if (viewId === 'journal-data-view') {
        renderJournalList(); // Refresh data list
    } else if (viewId === 'journal-form-view') {
        // Reset form saat masuk ke form view
        resetJournalForm();
    } else if (viewId === 'guru-dashboard-view') {
        // Reset tampilan guru
        document.getElementById('guru-content').style.display = 'none';
        document.getElementById('guru-login-area').style.display = 'block';
        document.getElementById('guru-password').value = '';
        document.getElementById('guru-login-error').textContent = '';
    }
}

function setupNavigationView() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = e.currentTarget.dataset.target;
            showView(target);
        });
    });
}

// -----------------------------------
// 2. Dashboard Siswa
// -----------------------------------

function updateDashboard() {
    document.getElementById('dashboard-student-name').textContent = studentData.name;
    document.getElementById('dashboard-student-class').textContent = studentData.studentClass;
    document.getElementById('journal-progress').textContent = journals.length;
    
    const today = new Date();
    document.getElementById('current-date').textContent = today.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    renderMiniCalendar(today.getFullYear(), today.getMonth());
}

function renderMiniCalendar(year, month) {
    const calendarEl = document.getElementById('mini-calendar');
    calendarEl.innerHTML = '';
    
    const date = new Date(year, month, 1);
    const monthName = date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    
    const header = document.createElement('div');
    header.innerHTML = `<h4>${monthName}</h4>`;
    calendarEl.appendChild(header);

    const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(7, 1fr)';
    grid.style.gap = '5px';
    grid.style.textAlign = 'center';

    daysOfWeek.forEach(day => {
        const dayHeader = document.createElement('strong');
        dayHeader.textContent = day;
        grid.appendChild(dayHeader);
    });

    // Cari hari pertama di bulan
    let startDay = date.getDay(); 
    // Isi spasi kosong
    for (let i = 0; i < startDay; i++) {
        grid.appendChild(document.createElement('div'));
    }

    // Tanggal
    const journalDates = journals.map(j => j.date);
    while (date.getMonth() === month) {
        const dayEl = document.createElement('div');
        dayEl.textContent = date.getDate();
        dayEl.style.padding = '5px';
        dayEl.style.borderRadius = '5px';
        
        const dateStr = date.toISOString().split('T')[0];
        if (journalDates.includes(dateStr)) {
            dayEl.style.backgroundColor = 'var(--primary-color)';
            dayEl.style.color = 'white';
            dayEl.style.fontWeight = 'bold';
            dayEl.title = 'Jurnal terisi';
        }

        grid.appendChild(dayEl);
        date.setDate(date.getDate() + 1);
    }
    calendarEl.appendChild(grid);
}

// -----------------------------------
// 3. Form Jurnal Harian & 4. Simpan ke LocalStorage
// -----------------------------------

// Mood Selector (3. Form Jurnal Harian)
function renderMoodSelector() {
    const selector = document.getElementById('mood-selector');
    selector.innerHTML = '';
    
    Object.keys(moods).forEach(key => {
        const mood = moods[key];
        const option = document.createElement('div');
        option.className = 'mood-option';
        option.dataset.moodKey = key;
        option.innerHTML = `<span>${mood.emoji}</span> ${mood.label}`;
        
        option.addEventListener('click', () => {
            document.querySelectorAll('.mood-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            document.getElementById('selected-mood').value = key;
        });
        selector.appendChild(option);
    });
}

document.getElementById('journal-form').addEventListener('submit', handleJournalSubmit);

function handleJournalSubmit(e) {
    e.preventDefault();
    
    const date = document.getElementById('journal-date').value;
    const activity = document.getElementById('journal-activity').value;
    const notes = document.getElementById('journal-notes').value;
    const moodKey = document.getElementById('selected-mood').value;
    
    if (!moodKey) {
        alert('Mohon pilih Mood hari ini.');
        return;
    }

    const newJournal = {
        id: isEditing ? editId : Date.now(),
        date,
        activity,
        notes,
        mood: moodKey,
        studentName: studentData.name,
        studentClass: studentData.studentClass
    };

    if (isEditing) {
        // Edit Jurnal
        const index = journals.findIndex(j => j.id === editId);
        if (index !== -1) {
            journals[index] = newJournal;
        }
        isEditing = false;
        editId = null;
    } else {
        // Simpan Jurnal Baru
        journals.push(newJournal);
    }

    localStorage.setItem(JOURNAL_KEY, JSON.stringify(journals));
    resetJournalForm();
    showMotivation(moodKey);
    updateDashboard(); // Update progress
    renderJournalList(); // Refresh list

    // Navigasi ke Data Jurnal setelah simpan/edit
    showView('journal-data-view');
}

function resetJournalForm() {
    document.getElementById('journal-form').reset();
    document.getElementById('selected-mood').value = '';
    document.querySelectorAll('.mood-option').forEach(opt => opt.classList.remove('selected'));
    document.getElementById('motivation-area').style.display = 'none';
    document.getElementById('cancel-edit-btn').style.display = 'none';
    
    isEditing = false;
    editId = null;
    
    // Atur tanggal ke hari ini secara default
    document.getElementById('journal-date').valueAsDate = new Date();
}

function showMotivation(moodKey) {
    const motivationEl = document.getElementById('motivation-area');
    const motivationTextEl = document.getElementById('motivation-text');
    
    motivationTextEl.textContent = moods[moodKey].motivation;
    motivationEl.style.display = 'block';
    
    // Sembunyikan setelah 5 detik
    setTimeout(() => {
        motivationEl.style.display = 'none';
    }, 5000);
}

// -----------------------------------
// 5. Tabel / Card Data Jurnal
// -----------------------------------

document.getElementById('journal-search').addEventListener('input', renderJournalList);
document.getElementById('mood-filter-select').addEventListener('change', renderJournalList);

function renderMoodFilterOptions() {
    const filterSelect = document.getElementById('mood-filter-select');
    filterSelect.innerHTML = '<option value="">Filter Mood (Semua)</option>';

    Object.keys(moods).forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = `${moods[key].emoji} ${moods[key].label}`;
        filterSelect.appendChild(option);
    });
}

function renderJournalList() {
    const listEl = document.getElementById('journal-list');
    const searchVal = document.getElementById('journal-search').value.toLowerCase();
    const moodFilter = document.getElementById('mood-filter-select').value;
    const noMessage = document.getElementById('no-journal-message');
    
    // Urutkan berdasarkan tanggal terbaru (tanggal string bisa diurutkan)
    const sortedJournals = [...journals].sort((a, b) => b.date.localeCompare(a.date));

    // Filter data
    const filteredJournals = sortedJournals.filter(j => {
        const matchesSearch = j.activity.toLowerCase().includes(searchVal) || 
                              j.notes.toLowerCase().includes(searchVal);
        const matchesMood = !moodFilter || j.mood === moodFilter;
        return matchesSearch && matchesMood;
    });

    listEl.innerHTML = '';
    
    if (filteredJournals.length === 0) {
        noMessage.style.display = 'block';
        return;
    }
    
    noMessage.style.display = 'none';

    filteredJournals.forEach(journal => {
        const mood = moods[journal.mood];
        const dateDisplay = new Date(journal.date + 'T00:00:00').toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
        
        const card = document.createElement('div');
        card.className = 'journal-card';
        card.style.borderLeftColor = mood.color;
        
        card.innerHTML = `
            <div class="journal-card-header">
                <span class="journal-card-mood">${mood.emoji}</span>
                <span class="journal-card-date">${dateDisplay}</span>
            </div>
            <h4>Kegiatan Utama: ${journal.activity}</h4>
            <p><strong>Refleksi:</strong> ${journal.notes}</p>
            <div class="journal-card-actions">
                <button class="btn secondary-btn edit-btn" data-id="${journal.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn danger-btn delete-btn" data-id="${journal.id}" style="background-color: var(--danger-color); color: white;"><i class="fas fa-trash-alt"></i> Hapus</button>
            </div>
        `;
        
        listEl.appendChild(card);
    });
    
    // 6. Edit & Hapus Jurnal Event Listeners
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', handleEditJournal);
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', handleDeleteJournal);
    });
}

// -----------------------------------
// 6. Edit & Hapus Jurnal
// -----------------------------------

function handleEditJournal(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    const journalToEdit = journals.find(j => j.id === id);
    
    if (journalToEdit) {
        // Set form values
        document.getElementById('journal-date').value = journalToEdit.date;
        document.getElementById('journal-activity').value = journalToEdit.activity;
        document.getElementById('journal-notes').value = journalToEdit.notes;
        
        // Pilih mood
        document.querySelectorAll('.mood-option').forEach(opt => opt.classList.remove('selected'));
        document.querySelector(`[data-mood-key="${journalToEdit.mood}"]`).classList.add('selected');
        document.getElementById('selected-mood').value = journalToEdit.mood;
        
        // Atur status edit
        isEditing = true;
        editId = id;
        document.getElementById('cancel-edit-btn').style.display = 'inline-block';
        document.getElementById('cancel-edit-btn').onclick = resetJournalForm;

        // Pindah ke form
        showView('journal-form-view');
    }
}

function handleDeleteJournal(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    
    if (confirm('Yakin ingin menghapus jurnal ini?')) {
        journals = journals.filter(j => j.id !== id);
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(journals));
        updateDashboard();
        renderJournalList();
    }
}

// -----------------------------------
// 7. Mode Gelap / Terang (Dark Mode Toggle)
// -----------------------------------

function setupDarkModeToggle() {
    const toggleBtn = document.getElementById('dark-mode-toggle');
    const body = document.body;
    const isDarkMode = localStorage.getItem('darkMode') === 'true';

    // Inisialisasi dari localStorage
    if (isDarkMode) {
        body.classList.add('dark-mode');
        document.querySelector('.light-icon').style.display = 'none';
        document.querySelector('.dark-icon').style.display = 'inline';
    } else {
        body.classList.remove('dark-mode');
        document.querySelector('.light-icon').style.display = 'inline';
        document.querySelector('.dark-icon').style.display = 'none';
    }

    toggleBtn.addEventListener('click', () => {
        const currentMode = body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', currentMode);

        if (currentMode) {
            document.querySelector('.light-icon').style.display = 'none';
            document.querySelector('.dark-icon').style.display = 'inline';
        } else {
            document.querySelector('.light-icon').style.display = 'inline';
            document.querySelector('.dark-icon').style.display = 'none';
        }
        // Pastikan grafik di-update warnanya
        renderMoodChart();
        if (document.getElementById('guru-content').style.display !== 'none') {
             renderGuruMoodChart();
        }
    });
}

// -----------------------------------
// 8. Grafik Mood (Chart.js)
// -----------------------------------

let moodChartInstance = null;
let guruMoodChartInstance = null;

function renderMoodChart() {
    const ctx = document.getElementById('moodChart').getContext('2d');
    
    // Hancurkan instance lama jika ada
    if (moodChartInstance) {
        moodChartInstance.destroy();
    }

    // Hitung frekuensi mood 7 hari terakhir
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const recentJournals = journals.filter(j => new Date(j.date) >= oneWeekAgo);

    const moodCounts = Object.keys(moods).reduce((acc, key) => ({ ...acc, [key]: 0 }), {});
    recentJournals.forEach(j => {
        if (moodCounts.hasOwnProperty(j.mood)) {
            moodCounts[j.mood]++;
        }
    });

    const labels = Object.values(moods).map(m => m.emoji + ' ' + m.label);
    const data = Object.keys(moods).map(key => moodCounts[key]);
    const colors = Object.values(moods).map(m => m.color);

    // Dapatkan warna teks dinamis dari CSS
    const computedStyle = getComputedStyle(document.body);
    const textColor = computedStyle.getPropertyValue('--text-color');

    moodChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: textColor // Set warna legend
                    }
                },
                title: {
                    display: true,
                    text: 'Mood Journal 7 Hari Terakhir',
                    color: textColor // Set warna title
                }
            }
        }
    });
}

// -----------------------------------
// 10. Dashboard Khusus Guru (Simulasi)
// -----------------------------------

document.getElementById('guru-login-btn').addEventListener('click', handleGuruLogin);
document.getElementById('guru-logout-btn').addEventListener('click', handleGuruLogout);

function handleGuruLogin() {
    const password = document.getElementById('guru-password').value;
    const errorEl = document.getElementById('guru-login-error');
    
    if (password === GURU_PASSWORD) {
        errorEl.textContent = '';
        document.getElementById('guru-login-area').style.display = 'none';
        document.getElementById('guru-content').style.display = 'block';
        renderGuruDashboard();
    } else {
        errorEl.textContent = '❌ Sandi salah. Coba lagi.';
    }
}

function handleGuruLogout() {
    document.getElementById('guru-content').style.display = 'none';
    document.getElementById('guru-login-area').style.display = 'block';
    document.getElementById('guru-password').value = '';
}

function renderGuruDashboard() {
    //data yang ditampilkan tetap data siswa yang login
    document.getElementById('guru-total-journals').textContent = journals.length;

    if (journals.length === 0) {
        document.getElementById('top-mood-highlight').textContent = 'N/A';
        document.getElementById('guru-avg-mood').textContent = 'N/A';
        renderGuruMoodChart(true); // Render chart kosong
        return;
    }

    const moodCounts = Object.keys(moods).reduce((acc, key) => ({ ...acc, [key]: 0 }), {});
    journals.forEach(j => {
        if (moodCounts.hasOwnProperty(j.mood)) {
            moodCounts[j.mood]++;
        }
    });

    // Mood Teratas (Highlight)
    let topMoodKey = '';
    let maxCount = 0;
    for (const key in moodCounts) {
        if (moodCounts[key] > maxCount) {
            maxCount = moodCounts[key];
            topMoodKey = key;
        }
    }
    
    if (topMoodKey) {
        const topMood = moods[topMoodKey];
        document.getElementById('top-mood-highlight').innerHTML = `${topMood.emoji} **${topMood.label}** (${maxCount} hari)`;
    } else {
        document.getElementById('top-mood-highlight').textContent = 'Belum ada data mood.';
    }
    
    // Rata-rata Mood (Simulasi, anggap mood sebagai skala 1-5)
    const moodScale = { 'sad': 1, 'angry': 2, 'tired': 3, 'calm': 4, 'happy': 5 };
    const totalScore = journals.reduce((sum, j) => sum + (moodScale[j.mood] || 3), 0);
    const avgScore = (totalScore / journals.length).toFixed(1);

    document.getElementById('guru-avg-mood').textContent = `${avgScore} / 5.0`;
    
    renderGuruMoodChart(false, moodCounts);
}

function renderGuruMoodChart(isEmpty = false, moodCounts = {}) {
     const ctx = document.getElementById('guruMoodChart').getContext('2d');
    
    if (guruMoodChartInstance) {
        guruMoodChartInstance.destroy();
    }

    const labels = Object.values(moods).map(m => m.label);
    const data = isEmpty ? new Array(labels.length).fill(0) : Object.keys(moods).map(key => moodCounts[key]);
    const colors = Object.values(moods).map(m => m.color);

    const computedStyle = getComputedStyle(document.body);
    const textColor = computedStyle.getPropertyValue('--text-color');
    
    guruMoodChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Frekuensi Mood',
                data: data,
                backgroundColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: textColor,
                        precision: 0
                    },
                    grid: {
                        color: 'rgba(150, 150, 150, 0.2)'
                    }
                },
                x: {
                    ticks: {
                        color: textColor
                    },
                    grid: {
                        color: 'rgba(150, 150, 150, 0.2)'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false,
                },
                title: {
                    display: true,
                    text: 'Distribusi Frekuensi Mood Siswa',
                    color: textColor
                }
            }
        }
    });
}