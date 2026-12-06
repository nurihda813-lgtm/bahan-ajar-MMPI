        // =========================================================================
        // 1. STATE APLIKASI & PENYIMPANAN SESI (SESSION STORAGE)
        // =========================================================================
        const STORAGE_KEY = 'pythagoras_discovery_state_v2';

        const defaultState = {
            currentPage: 0,
            completedPages: [0],
            studentName: '',
            // Halaman 2: Stimulation
            stimulationAnswer: null,
            // Halaman 3: Problem Statement
            probKnown: '',
            probAsked: '',
            probFormulation: '',
            probChecked: false,
            // Halaman 4: Data Collection
            selectedTrianglePreset: 0,
            observedTriangles: [0],
            // Halaman 5: Data Processing
            tableInputs: {
                r1_a2: '', r1_b2: '', r1_sum: '', r1_c2: '',
                r2_a2: '', r2_b2: '', r2_sum: '', r2_c2: '',
                r3_a2: '', r3_b2: '', r3_sum: '', r3_c2: ''
            },
            tableVerified: false,
            // Halaman 6: Verification
            verifAnswers: { q1: null, q2: null, q3: null },
            // Halaman 7: Generalization
            formulaParts: { part1: '', part2: '', part3: '' },
            formulaVerified: false,
            // Halaman 10: Evaluasi Kuis (10 Soal)
            quizCurrentIndex: 0,
            quizUserAnswers: Array(10).fill(null),
            quizSubmitted: false
        };

        let appState = loadState();

        function loadState() {
            try {
                const saved = sessionStorage.getItem(STORAGE_KEY);
                if (saved) {
                    return { ...defaultState, ...JSON.parse(saved) };
                }
            } catch (e) {
                console.warn('Gagal memuat sesi:', e);
            }
            return JSON.parse(JSON.stringify(defaultState));
        }

        function saveState() {
            try {
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
            } catch (e) {
                console.warn('Gagal menyimpan sesi:', e);
            }
            updateGlobalProgressUI();
            renderSidebar();
        }

        function markPageComplete(pageIdx) {
            if (!appState.completedPages.includes(pageIdx)) {
                appState.completedPages.push(pageIdx);
                saveState();
            }
        }

        // =========================================================================
        // 2. STRUKTUR 12 HALAMAN PEMBELAJARAN
        // =========================================================================
        const pagesMeta = [
            { id: 0, title: 'Beranda', short: 'Beranda', icon: 'fa-house', badge: null },
            { id: 1, title: 'Petunjuk & Tujuan', short: 'Petunjuk & Tujuan', icon: 'fa-compass', badge: 'Mindful' },
            { id: 2, title: '1. Stimulation', short: 'Stimulation', icon: 'fa-lightbulb', badge: 'Meaningful' },
            { id: 3, title: '2. Problem Statement', short: 'Problem Statement', icon: 'fa-magnifying-glass', badge: 'Mindful' },
            { id: 4, title: '3. Data Collection', short: 'Data Collection', icon: 'fa-shapes', badge: 'Joyful' },
            { id: 5, title: '4. Data Processing', short: 'Data Processing', icon: 'fa-table-cells', badge: 'Mindful' },
            { id: 6, title: '5. Verification', short: 'Verification', icon: 'fa-check-double', badge: 'Meaningful' },
            { id: 7, title: '6. Generalization', short: 'Generalization', icon: 'fa-award', badge: 'Mindful' },
            { id: 8, title: 'Materi Inti Pythagoras', short: 'Materi Inti', icon: 'fa-book-open', badge: 'Mindful' },
            { id: 9, title: 'Contoh Soal & Penerapan', short: 'Contoh & Penerapan', icon: 'fa-lightbulb', badge: 'Meaningful' },
            { id: 10, title: 'Latihan & Evaluasi', short: 'Evaluasi (10 Soal)', icon: 'fa-pen-to-square', badge: 'Joyful' },
            { id: 11, title: 'Hasil Pembelajaran', short: 'Hasil & Rapor', icon: 'fa-trophy', badge: 'Meaningful' }
        ];

        // =========================================================================
        // 3. BANK SOAL KUIS EVALUASI (10 SOAL: MUDAH, SEDANG, SULIT)
        // =========================================================================
        const quizQuestions = [
            {
                level: 'Mudah',
                category: 'Pemahaman Konsep',
                question: 'Pada sebuah segitiga siku-siku, sisi yang terletak tepat di hadapan sudut siku-siku (90°) dan merupakan sisi terpanjang disebut ....',
                options: ['Sisi alas', 'Sisi tegak', 'Hipotenusa (sisi miring)', 'Garis tinggi'],
                correct: 2,
                explanation: 'Sisi yang berada di depan sudut siku-siku (90°) selalu merupakan sisi terpanjang pada segitiga siku-siku dan dinamakan hipotenusa atau sisi miring.'
            },
            {
                level: 'Mudah',
                category: 'Pemahaman Konsep',
                question: 'Jika sebuah segitiga siku-siku memiliki panjang sisi saling tegak lurus p dan q, serta panjang sisi miring r, maka hubungan Teorema Pythagoras yang benar adalah ....',
                options: ['p² + r² = q²', 'p² + q² = r²', 'r² + q² = p²', 'p + q = r'],
                correct: 1,
                explanation: 'Kuadrat panjang sisi miring (r²) sama dengan jumlah kuadrat panjang kedua sisi penyikunya (p² + q²), sehingga ditulis p² + q² = r².'
            },
            {
                level: 'Mudah',
                category: 'Perhitungan Dasar',
                question: 'Diketahui segitiga siku-siku dengan panjang sisi tegak 6 cm dan sisi alas 8 cm. Panjang sisi miring segitiga tersebut adalah ....',
                options: ['10 cm', '12 cm', '14 cm', '48 cm'],
                correct: 0,
                explanation: 'c² = 6² + 8² = 36 + 64 = 100. Maka c = √100 = 10 cm.'
            },
            {
                level: 'Mudah',
                category: 'Perhitungan Dasar',
                question: 'Sebuah segitiga siku-siku memiliki sisi miring 13 cm dan salah satu sisi penyikunya 5 cm. Panjang sisi penyiku lainnya adalah ....',
                options: ['8 cm', '10 cm', '12 cm', '18 cm'],
                correct: 2,
                explanation: 'b² = c² - a² = 13² - 5² = 169 - 25 = 144. Maka b = √144 = 12 cm.'
            },
            {
                level: 'Sedang',
                category: 'Identifikasi Segitiga Siku-Siku',
                question: 'Manakah kelompok tiga bilangan berikut yang membentuk segitiga siku-siku (Tripel Pythagoras)?',
                options: ['4, 5, 6', '7, 24, 25', '8, 10, 12', '9, 12, 16'],
                correct: 1,
                explanation: 'Uji kuadrat: 7² + 24² = 49 + 576 = 625. Sedangkan 25² = 625. Karena 7² + 24² = 25², maka (7, 24, 25) membentuk segitiga siku-siku.'
            },
            {
                level: 'Sedang',
                category: 'Penerapan Kontekstual',
                question: 'Sebuah tangga sepanjang 5 meter disandarkan pada dinding tembok. Jika jarak ujung bawah tangga ke tembok adalah 3 meter, berapakah tinggi tembok yang dicapai ujung atas tangga?',
                options: ['2 meter', '3,5 meter', '4 meter', '8 meter'],
                correct: 2,
                explanation: 'Tinggi tembok t = √(5² - 3²) = √(25 - 9) = √16 = 4 meter.'
            },
            {
                level: 'Sedang',
                category: 'Penerapan Kontekstual',
                question: 'Sebuah lapangan berbentuk persegi panjang memiliki ukuran panjang 12 meter dan lebar 9 meter. Panjang lintasan diagonal lapangan tersebut adalah ....',
                options: ['15 meter', '18 meter', '21 meter', '25 meter'],
                correct: 0,
                explanation: 'Diagonal membagi persegi panjang menjadi dua segitiga siku-siku. d = √(12² + 9²) = √(144 + 81) = √225 = 15 meter.'
            },
            {
                level: 'Sulit',
                category: 'Pemecahan Masalah Kontekstual',
                question: 'Sebuah kapal berlayar dari pelabuhan A ke arah utara sejauh 80 km, kemudian berbelok ke arah timur sejauh 60 km menuju pelabuhan B. Jarak terdekat (garis lurus) dari pelabuhan A ke pelabuhan B adalah ....',
                options: ['90 km', '100 km', '120 km', '140 km'],
                correct: 1,
                explanation: 'Arah utara dan timur saling tegak lurus (90°). Jarak terdekat = √(80² + 60²) = √(6.400 + 3.600) = √10.000 = 100 km.'
            },
            {
                level: 'Sulit',
                category: 'Aplikasi Geometri',
                question: 'Sebuah tiang bendera setinggi 12 meter ditopang oleh seutas kawat baja yang diikatkan dari puncak tiang ke sebuah patok di tanah. Jika jarak patok ke pangkal tiang adalah 5 meter, panjang minimal kawat baja yang dibutuhkan adalah ....',
                options: ['13 meter', '15 meter', '17 meter', '19 meter'],
                correct: 0,
                explanation: 'Tiang tegak lurus dengan tanah. Panjang kawat = √(12² + 5²) = √(144 + 25) = √169 = 13 meter.'
            },
            {
                level: 'Sulit',
                category: 'Penalaran Tingkat Tinggi (HOTS)',
                question: 'Dua buah tiang listrik berdiri tegak sejajar berjarak 24 meter satu sama lain. Tinggi tiang pertama adalah 22 meter dan tinggi tiang kedua adalah 12 meter. Jika ujung atas kedua tiang dihubungkan oleh kabel lurus, panjang kabel tersebut adalah ....',
                options: ['25 meter', '26 meter', '28 meter', '30 meter'],
                correct: 1,
                explanation: 'Selisih tinggi kedua tiang = 22 - 12 = 10 meter. Jarak mendatar = 24 meter. Panjang kabel = √(24² + 10²) = √(576 + 100) = √676 = 26 meter.'
            }
        ];

        // =========================================================================
        // 4. HELPER UI & TOAST NOTIFIKASI
        // =========================================================================
        function showToast(message, type = 'info') {
            const box = document.getElementById('toast-box');
            const icon = document.getElementById('toast-icon');
            const msg = document.getElementById('toast-message');

            box.className = 'mb-5 p-4 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all page-animate';
            if (type === 'success') {
                box.classList.add('bg-emerald-50', 'border-emerald-200', 'text-emerald-900');
                icon.className = 'fa-solid fa-circle-check text-emerald-600 text-lg';
            } else if (type === 'error') {
                box.classList.add('bg-rose-50', 'border-rose-200', 'text-rose-900');
                icon.className = 'fa-solid fa-circle-exclamation text-rose-600 text-lg';
            } else {
                box.classList.add('bg-sky-50', 'border-sky-200', 'text-navy-900');
                icon.className = 'fa-solid fa-circle-info text-skybrand-600 text-lg';
            }
            msg.textContent = message;
            box.classList.remove('hidden');
        }

        function hideToast() {
            document.getElementById('toast-box').classList.add('hidden');
        }

        function getDeepLearningBadgeHTML(type) {
            if (!type) return '';
            const map = {
                Mindful: {
                    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    icon: 'fa-brain',
                    label: 'Mindful Learning • Berpikir Sadar & Reflektif'
                },
                Meaningful: {
                    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    icon: 'fa-earth-asia',
                    label: 'Meaningful Learning • Konteks Kehidupan Nyata'
                },
                Joyful: {
                    bg: 'bg-amber-50 text-amber-800 border-amber-200',
                    icon: 'fa-sparkles',
                    label: 'Joyful Learning • Eksplorasi Interaktif'
                }
            };
            const item = map[type];
            return `
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${item.bg}">
                    <i class="fa-solid ${item.icon}"></i>
                    ${item.label}
                </span>
            `;
        }

        // =========================================================================
        // 5. NAVIGASI & RENDER SIDEBAR
        // =========================================================================
        function toggleMobileDrawer() {
            const sidebar = document.getElementById('sidebar-nav');
            const overlay = document.getElementById('mobile-drawer-overlay');
            const isClosed = sidebar.classList.contains('-translate-x-full');
            if (isClosed) {
                sidebar.classList.remove('-translate-x-full');
                overlay.classList.remove('hidden');
            } else {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('hidden');
            }
        }

        function renderSidebar() {
            const navList = document.getElementById('nav-list');
            if (!navList) return;
            navList.innerHTML = pagesMeta.map(page => {
                const isActive = appState.currentPage === page.id;
                const isDone = appState.completedPages.includes(page.id);

                let btnClass = 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition-all ';
                if (isActive) {
                    btnClass += 'bg-navy-900 text-white shadow-sm';
                } else if (isDone) {
                    btnClass += 'bg-sky-50/70 text-navy-900 hover:bg-sky-100/80';
                } else {
                    btnClass += 'text-slate-600 hover:bg-slate-100';
                }

                const statusIcon = isDone && !isActive
                    ? '<i class="fa-solid fa-circle-check text-emerald-500 text-sm"></i>'
                    : isActive
                        ? '<span class="w-2 h-2 rounded-full bg-gold-400"></span>'
                        : '<span class="w-2 h-2 rounded-full bg-slate-300"></span>';

                return `
                    <button onclick="navigateTo(${page.id})" class="${btnClass}">
                        <span class="flex items-center gap-2.5 truncate">
                            <i class="fa-solid ${page.icon} w-4 text-center ${isActive ? 'text-gold-400' : 'text-skybrand-600'}"></i>
                            <span class="truncate">${page.short}</span>
                        </span>
                        ${statusIcon}
                    </button>
                `;
            }).join('');
        }

        function updateGlobalProgressUI() {
            const pct = Math.min(100, Math.round((appState.completedPages.length / pagesMeta.length) * 100));
            const bar = document.getElementById('global-progress-bar');
            const text = document.getElementById('global-progress-text');
            if (bar) bar.style.width = pct + '%';
            if (text) text.textContent = pct + '%';

            const nameEl = document.getElementById('header-student-name');
            if (nameEl) {
                nameEl.textContent = appState.studentName.trim() ? appState.studentName.trim() : 'Siswa Penjelajah';
            }
        }

        function navigateTo(pageIndex) {
            if (pageIndex < 0 || pageIndex >= pagesMeta.length) return;
            hideToast();
            appState.currentPage = pageIndex;
            markPageComplete(pageIndex);
            saveState();

            // Tutup drawer mobile jika terbuka
            const sidebar = document.getElementById('sidebar-nav');
            if (sidebar && !sidebar.classList.contains('-translate-x-full')) {
                toggleMobileDrawer();
            }

            renderCurrentPage();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function nextPage() {
            if (appState.currentPage < pagesMeta.length - 1) {
                navigateTo(appState.currentPage + 1);
            }
        }

        function prevPage() {
            if (appState.currentPage > 0) {
                navigateTo(appState.currentPage - 1);
            }
        }

        function updateBottomControls() {
            const prevBtn = document.getElementById('btn-prev-page');
            const nextBtn = document.getElementById('btn-next-page');
            const stepNum = document.getElementById('current-step-num');
            const controls = document.getElementById('bottom-nav-controls');

            if (stepNum) stepNum.textContent = appState.currentPage + 1;
            if (prevBtn) prevBtn.disabled = appState.currentPage === 0;

            if (controls) {
                if (appState.currentPage === 0) {
                    controls.classList.add('hidden');
                } else {
                    controls.classList.remove('hidden');
                }
            }

            if (nextBtn) {
                if (appState.currentPage === pagesMeta.length - 1) {
                    nextBtn.innerHTML = '<i class="fa-solid fa-house"></i> <span>Kembali ke Beranda</span>';
                    nextBtn.onclick = () => navigateTo(0);
                } else {
                    nextBtn.innerHTML = '<span>Langkah Selanjutnya</span> <i class="fa-solid fa-arrow-right"></i>';
                    nextBtn.onclick = nextPage;
                }
            }
        }

        // =========================================================================
        // 6. RENDERER SETIAP HALAMAN (12 HALAMAN LENGKAP)
        // =========================================================================
        function renderCurrentPage() {
            const container = document.getElementById('page-container');
            container.classList.remove('page-animate');
            void container.offsetWidth; // Trigger reflow animasi
            container.classList.add('page-animate');

            updateBottomControls();

            switch (appState.currentPage) {
                case 0: container.innerHTML = renderPage0_Home(); break;
                case 1: container.innerHTML = renderPage1_Guide(); break;
                case 2: container.innerHTML = renderPage2_Stimulation(); break;
                case 3: container.innerHTML = renderPage3_ProblemStatement(); break;
                case 4:
                    container.innerHTML = renderPage4_DataCollection();
                    drawInteractiveSquaresSVG(appState.selectedTrianglePreset);
                    break;
                case 5: container.innerHTML = renderPage5_DataProcessing(); break;
                case 6: container.innerHTML = renderPage6_Verification(); break;
                case 7: container.innerHTML = renderPage7_Generalization(); break;
                case 8: container.innerHTML = renderPage8_CoreMaterial(); break;
                case 9: container.innerHTML = renderPage9_ExamplesAndApplications(); break;
                case 10: container.innerHTML = renderPage10_Evaluation(); break;
                case 11: container.innerHTML = renderPage11_Results(); break;
            }
        }

        // -------------------------------------------------------------------------
        // HALAMAN 0: BERANDA
        // -------------------------------------------------------------------------
        function renderPage0_Home() {
            return `
                <div class="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
                    <!-- Hero Section -->
                    <div class="bg-gradient-to-br from-navy-950 via-navy-900 to-skybrand-900 text-white p-6 sm:p-10 lg:p-12 relative overflow-hidden">
                        <!-- Dekorasi Geometris Latar -->
                        <div class="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-skybrand-500/10 blur-2xl pointer-events-none"></div>
                        <div class="absolute right-1/3 -bottom-20 w-64 h-64 rounded-full bg-gold-400/10 blur-2xl pointer-events-none"></div>

                        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                            <div class="lg:col-span-7 space-y-5">
                                <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-gold-400">
                                    <i class="fa-solid fa-graduation-cap"></i>
                                    <span>Bahan Ajar Digital Interaktif • SMP/MTs Kelas VIII</span>
                                </div>

                                <h1 class="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                                    PYTHAGORAS <span class="text-gold-400">DISCOVERY</span>
                                </h1>

                                <p class="text-lg sm:text-xl font-display font-semibold text-sky-200">
                                    “Jelajahi, Temukan, dan Pahami Matematika!”
                                </p>

                                <p class="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                                    Selamat datang di ruang eksplorasi matematika! Di sini kamu tidak langsung menghafal rumus, melainkan akan <strong>mengamati, menyelidiki, dan menemukan sendiri</strong> rahasia hubungan sisi-sisi pada segitiga siku-siku melalui pendekatan <em>Guided Discovery Learning</em> dan <em>Deep Learning</em>.
                                </p>

                                <!-- Input Nama Siswa Opsional Sebelum Mulai -->
                                <div class="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/15 max-w-md">
                                    <label for="home-name-input" class="block text-xs font-semibold text-sky-200 mb-1.5">
                                        Masukkan Nama Lengkapmu Sebelum Memulai:
                                    </label>
                                    <div class="flex gap-2">
                                        <input type="text" id="home-name-input" value="${escapeHTML(appState.studentName)}"
                                            onchange="updateStudentName(this.value)"
                                            placeholder="Contoh: Ahmad Fauzan"
                                            class="w-full px-3.5 py-2 rounded-xl bg-navy-950/70 border border-sky-400/30 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-gold-400">
                                    </div>
                                </div>

                                <!-- Tombol Aksi Utama -->
                                <div class="flex flex-wrap items-center gap-3 pt-2">
                                    <button onclick="startAdventure()" class="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-navy-950 font-display font-bold text-sm sm:text-base shadow-lg shadow-amber-500/20 transition-all transform hover:-translate-y-0.5">
                                        <i class="fa-solid fa-rocket"></i>
                                        <span>Mulai Petualangan</span>
                                    </button>

                                    <button onclick="navigateTo(1)" class="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-all">
                                        <i class="fa-solid fa-book-open"></i>
                                        <span>Petunjuk Penggunaan</span>
                                    </button>
                                </div>
                            </div>

                            <!-- Ilustrasi SVG Segitiga Siku-Siku Interaktif -->
                            <div class="lg:col-span-5 flex justify-center">
                                <div class="bg-navy-950/60 p-6 rounded-3xl border border-sky-400/20 shadow-2xl w-full max-w-sm">
                                    <svg viewBox="0 0 300 260" class="w-full h-auto drop-shadow-md">
                                        <!-- Grid tipis -->
                                        <defs>
                                            <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                                                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.12)" stroke-width="1"/>
                                            </pattern>
                                        </defs>
                                        <rect width="300" height="260" fill="url(#smallGrid)" rx="16"/>

                                        <!-- Persegi Sisi Tegak (kiri) -->
                                        <rect x="35" y="70" width="60" height="120" fill="rgba(14,165,233,0.18)" stroke="#38bdf8" stroke-width="2" rx="4"/>
                                        <text x="65" y="135" fill="#bae6fd" font-size="12" font-weight="bold" text-anchor="middle">Sisi Tegak</text>

                                        <!-- Persegi Sisi Alas (bawah) -->
                                        <rect x="95" y="190" width="160" height="45" fill="rgba(16,185,129,0.18)" stroke="#34d399" stroke-width="2" rx="4"/>
                                        <text x="175" y="217" fill="#a7f3d0" font-size="12" font-weight="bold" text-anchor="middle">Sisi Alas</text>

                                        <!-- Segitiga Siku-Siku Utama -->
                                        <polygon points="95,70 95,190 255,190" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" stroke-width="3.5" stroke-linejoin="round"/>

                                        <!-- Tanda Siku-Siku 90 Derajat -->
                                        <polyline points="95,172 113,172 113,190" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
                                        <circle cx="104" cy="181" r="2" fill="#fbbf24"/>

                                        <!-- Label Hipotenusa -->
                                        <g transform="translate(185, 118) rotate(36.8)">
                                            <rect x="-48" y="-13" width="96" height="22" rx="6" fill="#0f1c38" stroke="#fbbf24" stroke-width="1.5"/>
                                            <text x="0" y="2" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">Hipotenusa (?)</text>
                                        </g>

                                        <!-- Titik Sudut -->
                                        <circle cx="95" cy="70" r="4.5" fill="#ffffff"/>
                                        <circle cx="95" cy="190" r="4.5" fill="#ffffff"/>
                                        <circle cx="255" cy="190" r="4.5" fill="#ffffff"/>
                                    </svg>
                                    <p class="text-center text-xs text-sky-200 mt-3 font-medium">
                                        Apa hubungan ketiga sisi segitiga siku-siku ini? Mari kita temukan!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Kartu Ringkasan Informasi Materi & Pendekatan -->
                    <div class="p-6 sm:p-8 bg-slate-50/70 space-y-5">
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <div class="w-10 h-10 rounded-xl bg-sky-100 text-skybrand-600 flex items-center justify-center mb-3">
                                    <i class="fa-solid fa-layer-group text-lg"></i>
                                </div>
                                <h3 class="font-display font-bold text-navy-900 text-base mb-1">Identitas Materi</h3>
                                <p class="text-xs text-slate-600 leading-relaxed">
                                    <strong>Materi:</strong> Teorema Pythagoras<br>
                                    <strong>Jenjang:</strong> SMP / MTs Kelas VIII<br>
                                    <strong>Fokus:</strong> Penemuan Konsep & Aplikasi
                                </p>
                            </div>

                            <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3">
                                    <i class="fa-solid fa-compass-drafting text-lg"></i>
                                </div>
                                <h3 class="font-display font-bold text-navy-900 text-base mb-1">Guided Discovery Learning</h3>
                                <p class="text-xs text-slate-600 leading-relaxed">
                                    6 tahapan sistematis: <em>Stimulation, Problem Statement, Data Collection, Data Processing, Verification,</em> dan <em>Generalization</em>.
                                </p>
                            </div>

                            <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                                    <i class="fa-solid fa-seedling text-lg"></i>
                                </div>
                                <h3 class="font-display font-bold text-navy-900 text-base mb-1">Pendekatan Deep Learning</h3>
                                <p class="text-xs text-slate-600 leading-relaxed">
                                    Belajar bermakna (<em>Meaningful</em>), penuh kesadaran (<em>Mindful</em>), dan menyenangkan (<em>Joyful</em>) melalui simulasi visual.
                                </p>
                            </div>
                        </div>

                        <!-- Kartu Identitas Pengembang -->
                        <div class="bg-white p-5 sm:p-6 rounded-2xl border border-sky-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div class="flex items-center gap-4">
                                <div class="w-12 h-12 rounded-2xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0 shadow-sm">
                                    <i class="fa-solid fa-id-card-clip text-xl"></i>
                                </div>
                                <div>
                                    <span class="text-[11px] font-bold uppercase tracking-wider text-skybrand-600 block">Identitas Pengembang</span>
                                    <h3 class="font-display font-bold text-navy-900 text-base sm:text-lg">Nur Ihda Maula</h3>
                                    <p class="text-xs text-slate-600 mt-0.5">
                                        <strong>NPM:</strong> 252151111043 &nbsp;•&nbsp; <strong>Kelas:</strong> 2025-B
                                    </p>
                                </div>
                            </div>
                            <span class="px-3.5 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-navy-900">
                                Pendidikan Matematika
                            </span>
                        </div>
                    </div>
                </div>
            `;
        }

        function updateStudentName(val) {
            appState.studentName = val;
            saveState();
        }

        function startAdventure() {
            const input = document.getElementById('home-name-input');
            if (input && input.value.trim()) {
                appState.studentName = input.value.trim();
            }
            navigateTo(1);
        }

        // -------------------------------------------------------------------------
        // HALAMAN 1: PETUNJUK DAN TUJUAN PEMBELAJARAN
        // -------------------------------------------------------------------------
        function renderPage1_Guide() {
            const gdlSteps = [
                { num: '1', name: 'Stimulation', desc: 'Mengamati fenomena nyata (tangga bersandar di tembok) untuk memunculkan rasa ingin tahu.' },
                { num: '2', name: 'Problem Statement', desc: 'Merumuskan pertanyaan dan mengidentifikasi informasi yang diketahui serta ditanyakan.' },
                { num: '3', name: 'Data Collection', desc: 'Bereksplorasi secara visual dengan persegi pada setiap sisi segitiga siku-siku.' },
                { num: '4', name: 'Data Processing', desc: 'Mengolah data ukuran sisi dalam tabel pengamatan untuk menemukan pola matematika.' },
                { num: '5', name: 'Verification', desc: 'Membuktikan kebenaran pola yang ditemukan pada kasus segitiga siku-siku lainnya.' },
                { num: '6', name: 'Generalization', desc: 'Menyimpulkan konsep Teorema Pythagoras dan menerapkannya dalam kehidupan sehari-hari.' }
            ];

            return `
                <div class="space-y-6">
                    <!-- Header Kartu -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Mindful')}
                            <span class="text-xs font-bold text-skybrand-600 bg-sky-50 px-3 py-1 rounded-full">Panduan Belajar</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            Petunjuk & Tujuan Pembelajaran
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Sebelum memulai penyelidikan, pahami tujuan yang akan kita capai dan bagaimana cara menggunakan platform interaktif ini.
                        </p>
                    </div>

                    <!-- Grid Tujuan & Kompetensi -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center">
                                    <i class="fa-solid fa-bullseye"></i>
                                </div>
                                <h2 class="font-display font-bold text-lg text-navy-900">Tujuan Pembelajaran</h2>
                            </div>
                            <ul class="space-y-3 text-sm text-slate-700">
                                <li class="flex items-start gap-2.5">
                                    <i class="fa-solid fa-check-circle text-skybrand-600 mt-1"></i>
                                    <span>Menemukan sendiri hubungan antarpanjang sisi pada segitiga siku-siku melalui eksplorasi luas persegi.</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <i class="fa-solid fa-check-circle text-skybrand-600 mt-1"></i>
                                    <span>Membuktikan kebenaran Teorema Pythagoras secara induktif dan logis.</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <i class="fa-solid fa-check-circle text-skybrand-600 mt-1"></i>
                                    <span>Menghitung panjang salah satu sisi segitiga siku-siku jika dua sisi lainnya diketahui.</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <i class="fa-solid fa-check-circle text-skybrand-600 mt-1"></i>
                                    <span>Menyelesaikan masalah kontekstual sehari-hari yang berkaitan dengan Teorema Pythagoras.</span>
                                </li>
                            </ul>
                        </div>

                        <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="w-10 h-10 rounded-xl bg-skybrand-600 text-white flex items-center justify-center">
                                    <i class="fa-solid fa-laptop-code"></i>
                                </div>
                                <h2 class="font-display font-bold text-lg text-navy-900">Petunjuk Penggunaan Website</h2>
                            </div>
                            <ol class="space-y-3 text-sm text-slate-700 list-decimal list-inside">
                                <li>Ikuti setiap tahapan secara berurutan dari <strong>Tahap 1 hingga Tahap 6</strong> melalui menu di samping atau tombol <em>Langkah Selanjutnya</em>.</li>
                                <li>Isilah setiap kolom jawaban dan aktivitas interaktif dengan sungguh-sungguh, lalu tekan tombol <strong>Periksa Jawaban</strong> untuk melihat umpan balik.</li>
                                <li>Gunakan visualisasi segitiga untuk mengamati perubahan ukuran secara sadar (<em>Mindful</em>).</li>
                                <li>Kerjakan <strong>Evaluasi Akhir (10 Soal)</strong> untuk mengukur pemahamanmu dan lihat rapor hasil belajarmu.</li>
                            </ol>
                        </div>
                    </div>

                    <!-- Alur 6 Tahapan Guided Discovery Learning -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <h2 class="font-display font-bold text-xl text-navy-900 mb-2">
                            Alur 6 Tahapan Guided Discovery Learning (GDL)
                        </h2>
                        <p class="text-sm text-slate-600 mb-6">
                            Kamu akan bertindak layaknya ilmuwan matematika yang menempuh 6 fase penemuan berikut:
                        </p>

                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            ${gdlSteps.map(step => `
                                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-skybrand-500 transition-colors">
                                    <div class="flex items-center gap-3 mb-2">
                                        <span class="w-8 h-8 rounded-lg bg-navy-900 text-gold-400 font-display font-bold text-sm flex items-center justify-center">
                                            ${step.num}
                                        </span>
                                        <h3 class="font-display font-bold text-navy-900 text-sm">${step.name}</h3>
                                    </div>
                                    <p class="text-xs text-slate-600 leading-relaxed">${step.desc}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        }

        // -------------------------------------------------------------------------
        // HALAMAN 2: STIMULATION (PEMBERIAN RANGSANGAN)
        // -------------------------------------------------------------------------
        function renderPage2_Stimulation() {
            const ans = appState.stimulationAnswer;

            return `
                <div class="space-y-6">
                    <!-- Header -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Meaningful')}
                            <span class="text-xs font-bold text-navy-900 bg-gold-400/30 px-3 py-1 rounded-full">Tahap 1 dari 6 • GDL</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            1. Stimulation (Pemberian Rangsangan)
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Amati peristiwa nyata di bawah ini dengan saksama. Hubungkan apa yang kamu lihat dengan bentuk geometri yang kamu kenal.
                        </p>
                    </div>

                    <!-- Kasus Kontekstual & Ilustrasi Tangga -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            <!-- Ilustrasi SVG Tangga, Tembok, Lantai -->
                            <div class="lg:col-span-6">
                                <div class="bg-sky-50/80 p-4 rounded-2xl border border-sky-200">
                                    <svg viewBox="0 0 360 280" class="w-full h-auto">
                                        <!-- Langit / Latar -->
                                        <rect x="0" y="0" width="360" height="240" fill="#f0f9ff" rx="12"/>
                                        <!-- Tanah / Lantai -->
                                        <rect x="0" y="235" width="360" height="45" fill="#cbd5e1" rx="6"/>
                                        <line x1="0" y1="235" x2="360" y2="235" stroke="#475569" stroke-width="3"/>
                                        <text x="210" y="262" fill="#1e293b" font-size="13" font-weight="bold" text-anchor="middle">Lantai (Jarak = 3 meter)</text>

                                        <!-- Dinding Tembok -->
                                        <rect x="35" y="30" width="55" height="205" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
                                        <!-- Tekstur Bata Tembok -->
                                        <line x1="35" y1="70" x2="90" y2="70" stroke="#64748b" stroke-width="1.5"/>
                                        <line x1="35" y1="110" x2="90" y2="110" stroke="#64748b" stroke-width="1.5"/>
                                        <line x1="35" y1="150" x2="90" y2="150" stroke="#64748b" stroke-width="1.5"/>
                                        <line x1="35" y1="190" x2="90" y2="190" stroke="#64748b" stroke-width="1.5"/>
                                        <text x="62" y="135" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle" transform="rotate(-90 62 135)">Tembok (Tinggi = ? m)</text>

                                        <!-- Segitiga Siku-Siku Sorotan -->
                                        <polygon points="90,75 90,235 210,235" fill="rgba(14,165,233,0.15)" stroke="#0284c7" stroke-width="2" stroke-dasharray="6 4"/>

                                        <!-- Simbol Siku-Siku di pertemuan tembok dan lantai -->
                                        <polyline points="90,217 108,217 108,235" fill="none" stroke="#0f1c38" stroke-width="2.5"/>

                                        <!-- Tangga Kayu (Sisi Miring) -->
                                        <line x1="90" y1="75" x2="210" y2="235" stroke="#d97706" stroke-width="7" stroke-linecap="round"/>
                                        <line x1="100" y1="70" x2="220" y2="230" stroke="#b45309" stroke-width="5" stroke-linecap="round"/>
                                        <!-- Anak Tangga -->
                                        <line x1="106" y1="96" x2="116" y2="91" stroke="#92400e" stroke-width="3.5"/>
                                        <line x1="124" y1="120" x2="134" y2="115" stroke="#92400e" stroke-width="3.5"/>
                                        <line x1="142" y1="144" x2="152" y2="139" stroke="#92400e" stroke-width="3.5"/>
                                        <line x1="160" y1="168" x2="170" y2="163" stroke="#92400e" stroke-width="3.5"/>
                                        <line x1="178" y1="192" x2="188" y2="187" stroke="#92400e" stroke-width="3.5"/>
                                        <line x1="196" y1="216" x2="206" y2="211" stroke="#92400e" stroke-width="3.5"/>

                                        <!-- Label Panjang Tangga -->
                                        <g transform="translate(185, 132) rotate(53)">
                                            <rect x="-56" y="-12" width="112" height="22" rx="6" fill="#0f1c38"/>
                                            <text x="0" y="3" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">Tangga = 5 meter</text>
                                        </g>

                                        <!-- Panah Jarak Lantai -->
                                        <line x1="92" y1="226" x2="208" y2="226" stroke="#0284c7" stroke-width="2"/>
                                        <text x="150" y="220" fill="#0369a1" font-size="11" font-weight="bold" text-anchor="middle">3 m</text>
                                    </svg>
                                </div>
                            </div>

                            <!-- Cerita Masalah & Pertanyaan Pemantik -->
                            <div class="lg:col-span-6 space-y-5">
                                <div class="p-5 rounded-2xl bg-amber-50 border border-amber-200">
                                    <h2 class="font-display font-bold text-navy-900 text-lg mb-2 flex items-center gap-2">
                                        <i class="fa-solid fa-stairs text-amber-600"></i>
                                        Situasi Kontekstual
                                    </h2>
                                    <p class="text-sm text-slate-700 leading-relaxed">
                                        Pak Budi ingin memperbaiki lampu di dinding luar rumahnya. Ia menyandarkan sebuah <strong>tangga sepanjang 5 meter</strong> pada tembok yang berdiri tegak lurus dengan lantai. Jarak kaki tangga bagian bawah ke tembok adalah <strong>3 meter</strong>.
                                    </p>
                                </div>

                                <div class="space-y-2.5">
                                    <h3 class="font-display font-bold text-navy-900 text-base">Pertanyaan Pemantik untuk Direnungkan:</h3>
                                    <ul class="space-y-2 text-sm text-slate-700">
                                        <li class="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                                            <span class="w-5 h-5 rounded-full bg-navy-900 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                                            <span>Apa hubungan bentuk geometri antara <strong>tangga, tembok, dan lantai</strong>?</span>
                                        </li>
                                        <li class="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                                            <span class="w-5 h-5 rounded-full bg-navy-900 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                                            <span>Bagaimana cara mengetahui <strong>tinggi tembok</strong> yang dicapai oleh ujung atas tangga tanpa harus memanjat dan mengukurnya langsung?</span>
                                        </li>
                                        <li class="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                                            <span class="w-5 h-5 rounded-full bg-navy-900 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                                            <span>Apakah terdapat hubungan matematika khusus antara panjang ketiga sisi tersebut?</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Aktivitas Cek Pemahaman Awal -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <h3 class="font-display font-bold text-navy-900 text-lg mb-2">
                            Aktivitas Pengamatan Awal
                        </h3>
                        <p class="text-sm text-slate-600 mb-4">
                            Berdasarkan ilustrasi di atas, bangun datar apakah yang terbentuk oleh tembok, lantai, dan tangga?
                        </p>

                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            ${[
                                { id: 'sama_sisi', label: 'Segitiga Sama Sisi', desc: 'Ketiga sisinya sama panjang' },
                                { id: 'siku_siku', label: 'Segitiga Siku-Siku', desc: 'Tembok & lantai membentuk sudut 90°' },
                                { id: 'tumpul', label: 'Segitiga Tumpul', desc: 'Memiliki sudut lebih dari 90°' }
                            ].map(opt => {
                                const isSelected = ans === opt.id;
                                let cardClass = 'p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ';
                                if (isSelected) {
                                    cardClass += opt.id === 'siku_siku'
                                        ? 'border-emerald-500 bg-emerald-50'
                                        : 'border-rose-500 bg-rose-50';
                                } else {
                                    cardClass += 'border-slate-200 hover:border-skybrand-500 bg-white';
                                }
                                return `
                                    <button onclick="selectStimulationOption('${opt.id}')" class="${cardClass}">
                                        <div class="font-display font-bold text-sm text-navy-900 mb-1">${opt.label}</div>
                                        <div class="text-xs text-slate-600">${opt.desc}</div>
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        ${ans ? `
                            <div class="mt-4 p-4 rounded-2xl ${ans === 'siku_siku' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-rose-50 border border-rose-200 text-rose-900'} text-sm">
                                ${ans === 'siku_siku'
                                    ? '<strong>Tepat sekali!</strong> Dinding tembok berdiri tegak lurus terhadap lantai sehingga membentuk sudut siku-siku (90°), dan tangga berperan sebagai sisi miringnya.'
                                    : '<strong>Kurang tepat.</strong> Perhatikan sudut pertemuan antara tembok yang tegak lurus dan lantai yang mendatar. Sudut tersebut besarnya 90° (siku-siku). Coba pilih lagi!'}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        function selectStimulationOption(optId) {
            appState.stimulationAnswer = optId;
            saveState();
            renderCurrentPage();
        }

        // -------------------------------------------------------------------------
        // HALAMAN 3: PROBLEM STATEMENT (IDENTIFIKASI MASALAH)
        // -------------------------------------------------------------------------
        function renderPage3_ProblemStatement() {
            return `
                <div class="space-y-6">
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Mindful')}
                            <span class="text-xs font-bold text-navy-900 bg-gold-400/30 px-3 py-1 rounded-full">Tahap 2 dari 6 • GDL</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            2. Problem Statement (Identifikasi Masalah)
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Mari pilah informasi penting dari kasus tangga Pak Budi tadi dan rumuskan masalah matematika yang perlu kita pecahkan!
                        </p>
                    </div>

                    <!-- Pertanyaan Penuntun -->
                    <div class="bg-sky-50 border border-sky-200 p-5 rounded-2xl">
                        <h3 class="font-display font-bold text-navy-900 text-sm mb-2 flex items-center gap-2">
                            <i class="fa-solid fa-compass text-skybrand-600"></i>
                            Pertanyaan Penuntun Merumuskan Masalah:
                        </h3>
                        <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            1) Ukuran apa saja yang sudah disebutkan dalam cerita? &nbsp;•&nbsp;
                            2) Bagian sisi segitiga manakah yang belum diketahui panjangnya? &nbsp;•&nbsp;
                            3) Pertanyaan apa yang harus kita jawab agar permasalahan Pak Budi terselesaikan?
                        </p>
                    </div>

                    <!-- Form Interaktif Identifikasi Masalah -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-5">
                        <div>
                            <label class="block font-display font-bold text-sm text-navy-900 mb-1.5">
                                1. Informasi yang Diketahui:
                            </label>
                            <textarea id="input-prob-known" rows="2"
                                placeholder="Tuliskan ukuran panjang tangga dan jarak kaki tangga ke tembok..."
                                class="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-skybrand-600">${escapeHTML(appState.probKnown)}</textarea>
                        </div>

                        <div>
                            <label class="block font-display font-bold text-sm text-navy-900 mb-1.5">
                                2. Informasi yang Ditanyakan:
                            </label>
                            <textarea id="input-prob-asked" rows="2"
                                placeholder="Tuliskan ukuran yang belum diketahui dan ingin dicari..."
                                class="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-skybrand-600">${escapeHTML(appState.probAsked)}</textarea>
                        </div>

                        <div>
                            <label class="block font-display font-bold text-sm text-navy-900 mb-1.5">
                                3. Rumusan Masalah (Hipotesis Awal):
                            </label>
                            <textarea id="input-prob-formulation" rows="2"
                                placeholder="Contoh: Bagaimana hubungan panjang sisi alas, sisi tegak, dan sisi miring pada segitiga siku-siku?"
                                class="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-skybrand-600">${escapeHTML(appState.probFormulation)}</textarea>
                        </div>

                        <div class="flex flex-wrap items-center gap-3 pt-2">
                            <button onclick="checkProblemStatement()" class="px-6 py-3 rounded-xl bg-skybrand-600 hover:bg-skybrand-500 text-white font-semibold text-sm shadow-sm transition-all">
                                <i class="fa-solid fa-check mr-1.5"></i> Simpan & Periksa Identifikasi
                            </button>
                            <button onclick="fillExampleProblemStatement()" class="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-all">
                                <i class="fa-solid fa-wand-magic-sparkles mr-1"></i> Bantu Isi Contoh Panduan
                            </button>
                        </div>

                        ${appState.probChecked ? `
                            <div class="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-sm text-emerald-950">
                                <div class="font-display font-bold flex items-center gap-2 text-emerald-800">
                                    <i class="fa-solid fa-circle-check"></i>
                                    <span>Bagus! Identifikasi Masalahmu Telah Tersimpan.</span>
                                </div>
                                <p class="text-xs sm:text-sm text-emerald-900">
                                    <strong>Pembanding Ideal:</strong><br>
                                    • <strong>Diketahui:</strong> Panjang tangga (sisi miring) = 5 meter, jarak kaki tangga ke tembok (sisi alas) = 3 meter.<br>
                                    • <strong>Ditanyakan:</strong> Tinggi tembok yang dicapai tangga (sisi tegak).<br>
                                    • <strong>Rumusan Masalah:</strong> Bagaimana cara menentukan panjang salah satu sisi segitiga siku-siku jika dua sisi lainnya diketahui? Mari kita selidiki pada tahap pengumpulan data!
                                </p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        function checkProblemStatement() {
            const known = document.getElementById('input-prob-known').value.trim();
            const asked = document.getElementById('input-prob-asked').value.trim();
            const form = document.getElementById('input-prob-formulation').value.trim();

            if (!known || !asked || !form) {
                showToast('Lengkapi ketiga kolom identifikasi masalah terlebih dahulu ya!', 'error');
                return;
            }

            appState.probKnown = known;
            appState.probAsked = asked;
            appState.probFormulation = form;
            appState.probChecked = true;
            saveState();
            renderCurrentPage();
            showToast('Identifikasi masalah berhasil disimpan!', 'success');
        }

        function fillExampleProblemStatement() {
            appState.probKnown = 'Panjang tangga (sisi miring) = 5 meter dan jarak kaki tangga ke tembok (sisi alas) = 3 meter.';
            appState.probAsked = 'Tinggi tembok yang dicapai ujung atas tangga (sisi tegak).';
            appState.probFormulation = 'Bagaimana hubungan antara kuadrat sisi alas, sisi tegak, dan sisi miring pada segitiga siku-siku?';
            appState.probChecked = true;
            saveState();
            renderCurrentPage();
        }

        // -------------------------------------------------------------------------
        // HALAMAN 4: DATA COLLECTION (PENGUMPULAN DATA VISUAL)
        // -------------------------------------------------------------------------
        const trianglePresets = [
            { a: 3, b: 4, c: 5, title: 'Segitiga Percobaan 1 (3, 4, 5)' },
            { a: 6, b: 8, c: 10, title: 'Segitiga Percobaan 2 (6, 8, 10)' },
            { a: 5, b: 12, c: 13, title: 'Segitiga Percobaan 3 (5, 12, 13)' }
        ];

        function renderPage4_DataCollection() {
            const idx = appState.selectedTrianglePreset;
            const tri = trianglePresets[idx];
            const areaA = tri.a * tri.a;
            const areaB = tri.b * tri.b;
            const areaC = tri.c * tri.c;

            return `
                <div class="space-y-6">
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Joyful')}
                            <span class="text-xs font-bold text-navy-900 bg-gold-400/30 px-3 py-1 rounded-full">Tahap 3 dari 6 • GDL</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            3. Data Collection (Pengumpulan Data Visual)
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Pilih setiap model segitiga siku-siku di bawah ini, lalu amati ukuran masing-masing sisi dan <strong>luas persegi yang menempel pada setiap sisi</strong>!
                        </p>
                    </div>

                    <!-- Tombol Pilih Model Segitiga -->
                    <div class="flex flex-wrap gap-3">
                        ${trianglePresets.map((item, i) => {
                            const active = i === idx;
                            return `
                                <button onclick="selectTrianglePreset(${i})" class="px-5 py-3 rounded-xl font-display font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${active ? 'bg-navy-900 text-gold-400 shadow-md' : 'bg-white text-slate-700 border border-slate-200 hover:border-skybrand-500'}">
                                    <i class="fa-solid fa-play text-[10px]"></i>
                                    <span>${item.title}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>

                    <!-- Area Eksplorasi Visual & Panel Data -->
                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <!-- Kanvas SVG Eksplorasi Persegi -->
                        <div class="lg:col-span-7 bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col items-center justify-center">
                            <div id="svg-squares-wrapper" class="w-full max-w-md"></div>
                            <p class="text-xs text-slate-500 text-center mt-2">
                                Ilustrasi: Persegi dibangun tepat pada setiap sisi segitiga siku-siku.
                            </p>
                        </div>

                        <!-- Kartu Pengamatan Data -->
                        <div class="lg:col-span-5 space-y-4">
                            <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
                                <h2 class="font-display font-bold text-lg text-navy-900">
                                    Hasil Pengamatan: ${tri.title}
                                </h2>

                                <div class="space-y-3">
                                    <div class="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between">
                                        <div>
                                            <span class="text-xs font-bold text-skybrand-600 block">Persegi Sisi Tegak (a = ${tri.a})</span>
                                            <span class="text-xs text-slate-600">Luas = ${tri.a} × ${tri.a}</span>
                                        </div>
                                        <span class="font-display font-extrabold text-xl text-navy-900">${areaA} satuan²</span>
                                    </div>

                                    <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                                        <div>
                                            <span class="text-xs font-bold text-emerald-700 block">Persegi Sisi Alas (b = ${tri.b})</span>
                                            <span class="text-xs text-slate-600">Luas = ${tri.b} × ${tri.b}</span>
                                        </div>
                                        <span class="font-display font-extrabold text-xl text-navy-900">${areaB} satuan²</span>
                                    </div>

                                    <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-between">
                                        <div>
                                            <span class="text-xs font-bold text-amber-800 block">Persegi Sisi Miring (c = ${tri.c})</span>
                                            <span class="text-xs text-slate-600">Luas = ${tri.c} × ${tri.c}</span>
                                        </div>
                                        <span class="font-display font-extrabold text-xl text-navy-900">${areaC} satuan²</span>
                                    </div>
                                </div>

                                <div class="p-4 rounded-2xl bg-navy-900 text-white text-xs sm:text-sm leading-relaxed">
                                    <p class="font-bold text-gold-400 mb-1"><i class="fa-solid fa-eye mr-1"></i> Coba Perhatikan & Bandingkan!</p>
                                    Jika kamu menjumlahkan <strong>Luas Persegi Sisi Tegak (${areaA})</strong> ditambah <strong>Luas Persegi Sisi Alas (${areaB})</strong>, berapakah hasilnya dibandingkan dengan <strong>Luas Persegi Sisi Miring (${areaC})</strong>?
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        function selectTrianglePreset(idx) {
            appState.selectedTrianglePreset = idx;
            if (!appState.observedTriangles.includes(idx)) {
                appState.observedTriangles.push(idx);
            }
            saveState();
            renderCurrentPage();
        }

        function drawInteractiveSquaresSVG(presetIdx) {
            const wrapper = document.getElementById('svg-squares-wrapper');
            if (!wrapper) return;

            const tri = trianglePresets[presetIdx];
            // Skala visual proporsional agar selalu muat rapi di viewBox 380x360
            const scale = presetIdx === 0 ? 22 : (presetIdx === 1 ? 11 : 9.5);
            const aPx = tri.a * scale;
            const bPx = tri.b * scale;

            // Titik sudut siku-siku di (145, 225)
            const x0 = 145;
            const y0 = 225;
            const xTop = x0;
            const yTop = y0 - aPx;
            const xRight = x0 + bPx;
            const yRight = y0;

            // Vektor arah sisi miring dari (xTop, yTop) ke (xRight, yRight)
            const dx = xRight - xTop;
            const dy = yRight - yTop;
            // Vektor normal keluar (ke kanan atas) untuk persegi hipotenusa: (dy, -dx) -> (aPx, bPx)
            const nx = aPx;
            const ny = -bPx;

            const p1 = `${xTop},${yTop}`;
            const p2 = `${xRight},${yRight}`;
            const p3 = `${xRight + nx},${yRight + ny}`;
            const p4 = `${xTop + nx},${yTop + ny}`;

            const midHypX = (xTop + xRight + nx) / 2;
            const midHypY = (yTop + yRight + ny) / 2;

            wrapper.innerHTML = `
                <svg viewBox="0 0 380 350" class="w-full h-auto bg-slate-50 rounded-2xl border border-slate-200">
                    <!-- Persegi Sisi Tegak (Kiri) -->
                    <rect x="${x0 - aPx}" y="${yTop}" width="${aPx}" height="${aPx}"
                        fill="rgba(14,165,233,0.22)" stroke="#0284c7" stroke-width="2.5"/>
                    <text x="${x0 - aPx / 2}" y="${yTop + aPx / 2 + 4}" fill="#0369a1" font-size="13" font-weight="bold" text-anchor="middle">
                        L = ${tri.a * tri.a}
                    </text>

                    <!-- Persegi Sisi Alas (Bawah) -->
                    <rect x="${x0}" y="${y0}" width="${bPx}" height="${bPx}"
                        fill="rgba(16,185,129,0.22)" stroke="#059669" stroke-width="2.5"/>
                    <text x="${x0 + bPx / 2}" y="${y0 + bPx / 2 + 4}" fill="#047857" font-size="13" font-weight="bold" text-anchor="middle">
                        L = ${tri.b * tri.b}
                    </text>

                    <!-- Persegi Sisi Miring (Hipotenusa) -->
                    <polygon points="${p1} ${p2} ${p3} ${p4}"
                        fill="rgba(245,158,11,0.25)" stroke="#d97706" stroke-width="2.5"/>
                    <text x="${midHypX}" y="${midHypY + 4}" fill="#b45309" font-size="13" font-weight="bold" text-anchor="middle">
                        L = ${tri.c * tri.c}
                    </text>

                    <!-- Segitiga Siku-Siku Pusat -->
                    <polygon points="${xTop},${yTop} ${x0},${y0} ${xRight},${yRight}"
                        fill="#0f1c38" stroke="#fbbf24" stroke-width="2.5"/>

                    <!-- Tanda Siku-Siku -->
                    <polyline points="${x0},${y0 - 12} ${x0 + 12},${y0 - 12} ${x0 + 12},${y0}" fill="none" stroke="#fbbf24" stroke-width="2"/>

                    <!-- Label Panjang Sisi -->
                    <text x="${x0 - 8}" y="${yTop + aPx / 2}" fill="#0f1c38" font-size="11" font-weight="bold" text-anchor="end">a=${tri.a}</text>
                    <text x="${x0 + bPx / 2}" y="${y0 + 14}" fill="#0f1c38" font-size="11" font-weight="bold" text-anchor="middle">b=${tri.b}</text>
                    <text x="${(xTop + xRight) / 2 + 8}" y="${(yTop + yRight) / 2 - 4}" fill="#fbbf24" font-size="11" font-weight="bold">c=${tri.c}</text>
                </svg>
            `;
        }

        // -------------------------------------------------------------------------
        // HALAMAN 5: DATA PROCESSING (PENGOLAHAN DATA)
        // -------------------------------------------------------------------------
        function renderPage5_DataProcessing() {
            const t = appState.tableInputs;
            const rows = [
                { id: 'r1', no: 1, a: 3, b: 4, c: 5 },
                { id: 'r2', no: 2, a: 5, b: 12, c: 13 },
                { id: 'r3', no: 3, a: 6, b: 8, c: 10 }
            ];

            return `
                <div class="space-y-6">
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Mindful')}
                            <span class="text-xs font-bold text-navy-900 bg-gold-400/30 px-3 py-1 rounded-full">Tahap 4 dari 6 • GDL</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            4. Data Processing (Pengolahan Data)
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Lengkapi tabel pengamatan di bawah ini dengan menghitung kuadrat setiap sisi segitiga siku-siku, lalu amati hubungan bilangan yang muncul!
                        </p>
                    </div>

                    <!-- Tabel Pengolahan Data Interaktif -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="overflow-x-auto">
                            <table class="w-full text-sm text-left border-collapse">
                                <thead>
                                    <tr class="bg-navy-900 text-white text-xs uppercase tracking-wider">
                                        <th class="p-3.5 rounded-tl-xl">Segitiga</th>
                                        <th class="p-3.5 text-center">Sisi Tegak (a)</th>
                                        <th class="p-3.5 text-center">Sisi Alas (b)</th>
                                        <th class="p-3.5 text-center">Sisi Miring (c)</th>
                                        <th class="p-3.5 text-center bg-skybrand-600">a²</th>
                                        <th class="p-3.5 text-center bg-skybrand-600">b²</th>
                                        <th class="p-3.5 text-center bg-emerald-600">a² + b²</th>
                                        <th class="p-3.5 text-center bg-amber-500 text-navy-950 rounded-tr-xl">c²</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-200">
                                    ${rows.map(r => {
                                        const vA2 = t[`${r.id}_a2`];
                                        const vB2 = t[`${r.id}_b2`];
                                        const vSum = t[`${r.id}_sum`];
                                        const vC2 = t[`${r.id}_c2`];

                                        const getInputStyle = (val, expected) => {
                                            if (!appState.tableVerified) return 'border-slate-300 bg-white';
                                            return Number(val) === expected
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                                                : 'border-rose-500 bg-rose-50 text-rose-900 font-bold';
                                        };

                                        return `
                                            <tr class="hover:bg-slate-50/80">
                                                <td class="p-3.5 font-display font-bold text-navy-900">Segitiga ${r.no}</td>
                                                <td class="p-3.5 text-center font-semibold">${r.a}</td>
                                                <td class="p-3.5 text-center font-semibold">${r.b}</td>
                                                <td class="p-3.5 text-center font-semibold">${r.c}</td>
                                                <td class="p-2.5 text-center">
                                                    <input type="number" id="${r.id}_a2" value="${vA2}" placeholder="?"
                                                        class="w-16 sm:w-20 p-2 text-center rounded-xl border-2 focus:outline-none focus:border-skybrand-500 ${getInputStyle(vA2, r.a * r.a)}">
                                                </td>
                                                <td class="p-2.5 text-center">
                                                    <input type="number" id="${r.id}_b2" value="${vB2}" placeholder="?"
                                                        class="w-16 sm:w-20 p-2 text-center rounded-xl border-2 focus:outline-none focus:border-skybrand-500 ${getInputStyle(vB2, r.b * r.b)}">
                                                </td>
                                                <td class="p-2.5 text-center">
                                                    <input type="number" id="${r.id}_sum" value="${vSum}" placeholder="?"
                                                        class="w-16 sm:w-20 p-2 text-center rounded-xl border-2 focus:outline-none focus:border-emerald-500 ${getInputStyle(vSum, r.a * r.a + r.b * r.b)}">
                                                </td>
                                                <td class="p-2.5 text-center">
                                                    <input type="number" id="${r.id}_c2" value="${vC2}" placeholder="?"
                                                        class="w-16 sm:w-20 p-2 text-center rounded-xl border-2 focus:outline-none focus:border-amber-500 ${getInputStyle(vC2, r.c * r.c)}">
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>

                        <div class="mt-6 flex flex-wrap items-center gap-3">
                            <button onclick="verifyDataTable()" class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow-sm transition-all">
                                <i class="fa-solid fa-calculator mr-1.5 text-gold-400"></i> Periksa Jawaban Tabel
                            </button>
                            <button onclick="resetDataTable()" class="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-all">
                                <i class="fa-solid fa-rotate-left mr-1"></i> Ulangi Pengisian
                            </button>
                        </div>

                        ${appState.tableVerified ? renderTableFeedback() : ''}
                    </div>
                </div>
            `;
        }

        function verifyDataTable() {
            const keys = ['r1_a2', 'r1_b2', 'r1_sum', 'r1_c2', 'r2_a2', 'r2_b2', 'r2_sum', 'r2_c2', 'r3_a2', 'r3_b2', 'r3_sum', 'r3_c2'];
            keys.forEach(k => {
                const el = document.getElementById(k);
                if (el) appState.tableInputs[k] = el.value.trim();
            });
            appState.tableVerified = true;
            saveState();
            renderCurrentPage();
        }

        function resetDataTable() {
            Object.keys(appState.tableInputs).forEach(k => appState.tableInputs[k] = '');
            appState.tableVerified = false;
            saveState();
            renderCurrentPage();
        }

        function renderTableFeedback() {
            const t = appState.tableInputs;
            const expected = {
                r1_a2: 9, r1_b2: 16, r1_sum: 25, r1_c2: 25,
                r2_a2: 25, r2_b2: 144, r2_sum: 169, r2_c2: 169,
                r3_a2: 36, r3_b2: 64, r3_sum: 100, r3_c2: 100
            };
            const allCorrect = Object.keys(expected).every(k => Number(t[k]) === expected[k] && t[k] !== '');

            if (allCorrect) {
                return `
                    <div class="mt-5 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2">
                        <div class="font-display font-bold text-emerald-800 flex items-center gap-2">
                            <i class="fa-solid fa-circle-check text-lg"></i>
                            <span>Luar Biasa! Semua Perhitungan Tabel Benar!</span>
                        </div>
                        <p class="text-sm leading-relaxed">
                            Perhatikan dua kolom terakhir: nilai <strong>a² + b²</strong> selalu <strong>SAMA DENGAN</strong> nilai <strong>c²</strong> (25 = 25, 169 = 169, dan 100 = 100). Pola inilah kunci utama penemuan kita!
                        </p>
                    </div>
                `;
            } else {
                return `
                    <div class="mt-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm">
                        <strong>Masih ada kolom yang belum tepat (ditandai kotak merah).</strong> Ingat bahwa kuadrat suatu bilangan adalah perkalian bilangan itu dengan dirinya sendiri (misal: 5² = 5 × 5 = 25). Silakan perbaiki dan periksa kembali!
                    </div>
                `;
            }
        }

        // -------------------------------------------------------------------------
        // HALAMAN 6: VERIFICATION (PEMBUKTIAN)
        // -------------------------------------------------------------------------
        function renderPage6_Verification() {
            const v = appState.verifAnswers;

            const verifTasks = [
                {
                    key: 'q1',
                    title: 'Pembuktian 1: Kembali ke Masalah Tangga Pak Budi',
                    story: 'Ingat masalah di awal? Panjang tangga (c) = 5 meter dan jarak kaki tangga ke tembok (b) = 3 meter. Jika pola a² + b² = c² berlaku, berapakah tinggi tembok (a) yang dicapai tangga?',
                    options: [
                        { id: '3', text: '3 meter' },
                        { id: '4', text: '4 meter' },
                        { id: '6', text: '6 meter' }
                    ],
                    correct: '4',
                    explanation: 'Karena a² + 3² = 5², maka a² + 9 = 25 → a² = 25 - 9 = 16 → a = √16 = 4 meter. Terbukti!'
                },
                {
                    key: 'q2',
                    title: 'Pembuktian 2: Uji Ukuran Segitiga Baru',
                    story: 'Diketahui sebuah segitiga siku-siku memiliki sisi saling tegak lurus masing-masing 8 cm dan 15 cm. Berapakah panjang sisi miringnya (c)?',
                    options: [
                        { id: '17', text: '17 cm' },
                        { id: '20', text: '20 cm' },
                        { id: '23', text: '23 cm' }
                    ],
                    correct: '17',
                    explanation: 'c² = 8² + 15² = 64 + 225 = 289. Karena 17 × 17 = 289, maka c = 17 cm.'
                },
                {
                    key: 'q3',
                    title: 'Pembuktian 3: Menguji Kebalikan (Apakah Segitiga Siku-Siku?)',
                    story: 'Sebuah segitiga memiliki panjang sisi 9 cm, 12 cm, dan 15 cm. Apakah segitiga tersebut merupakan segitiga siku-siku?',
                    options: [
                        { id: 'ya', text: 'Ya, karena 9² + 12² = 15² (81 + 144 = 225)' },
                        { id: 'tidak', text: 'Tidak, karena jumlah sisinya ganjil' },
                        { id: 'ragu', text: 'Tidak, karena 9 + 12 tidak sama dengan 15' }
                    ],
                    correct: 'ya',
                    explanation: 'Benar! 9² + 12² = 81 + 144 = 225, dan 15² = 225. Karena memenuhi persamaan kuadrat tersebut, segitiga ini pasti siku-siku.'
                }
            ];

            return `
                <div class="space-y-6">
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Meaningful')}
                            <span class="text-xs font-bold text-navy-900 bg-gold-400/30 px-3 py-1 rounded-full">Tahap 5 dari 6 • GDL</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            5. Verification (Pembuktian)
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Mari uji hipotesis yang telah kamu temukan pada tabel sebelumnya! Apakah hubungan <strong>jumlah kuadrat sisi tegak dan sisi alas sama dengan kuadrat sisi miring</strong> selalu berlaku?
                        </p>
                    </div>

                    <div class="space-y-5">
                        ${verifTasks.map(task => {
                            const chosen = v[task.key];
                            const isCorrect = chosen === task.correct;

                            return `
                                <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
                                    <h3 class="font-display font-bold text-base sm:text-lg text-navy-900">${task.title}</h3>
                                    <p class="text-sm text-slate-700 leading-relaxed">${task.story}</p>

                                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        ${task.options.map(opt => {
                                            const active = chosen === opt.id;
                                            let cls = 'p-3.5 rounded-xl border-2 text-left text-sm font-semibold transition-all ';
                                            if (active) {
                                                cls += opt.id === task.correct
                                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                                    : 'border-rose-500 bg-rose-50 text-rose-900';
                                            } else {
                                                cls += 'border-slate-200 hover:border-skybrand-500 text-slate-700';
                                            }
                                            return `
                                                <button onclick="answerVerification('${task.key}', '${opt.id}')" class="${cls}">
                                                    ${opt.text}
                                                </button>
                                            `;
                                        }).join('')}
                                    </div>

                                    ${chosen ? `
                                        <div class="p-4 rounded-2xl text-xs sm:text-sm ${isCorrect ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-rose-50 border border-rose-200 text-rose-900'}">
                                            <strong>${isCorrect ? 'Terbukti Benar!' : 'Belum Tepat.'}</strong> ${task.explanation}
                                        </div>
                                    ` : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }

        function answerVerification(qKey, optId) {
            appState.verifAnswers[qKey] = optId;
            saveState();
            renderCurrentPage();
        }

        // -------------------------------------------------------------------------
        // HALAMAN 7: GENERALIZATION (MENARIK KESIMPULAN)
        // -------------------------------------------------------------------------
        function renderPage7_Generalization() {
            const fp = appState.formulaParts;

            return `
                <div class="space-y-6">
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Mindful')}
                            <span class="text-xs font-bold text-navy-900 bg-gold-400/30 px-3 py-1 rounded-full">Tahap 6 dari 6 • GDL</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            6. Generalization (Menarik Kesimpulan)
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Selamat! Kamu telah melewati tahap pengamatan, pengolahan data, dan pembuktian. Sekarang saatnya menyusun kesimpulan akhir dari penemuanmu!
                        </p>
                    </div>

                    <!-- Aktivitas Melengkapi Rumus Teorema Pythagoras -->
                    <div class="bg-gradient-to-br from-navy-900 to-navy-950 text-white p-6 sm:p-8 rounded-3xl shadow-lg space-y-5">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl bg-gold-400 text-navy-950 flex items-center justify-center font-bold">
                                <i class="fa-solid fa-square-root-variable"></i>
                            </div>
                            <div>
                                <h2 class="font-display font-bold text-lg text-gold-400">Susun Rumus Penemuanmu</h2>
                                <p class="text-xs text-sky-200">Jika <strong>a</strong> dan <strong>b</strong> adalah sisi penyiku (tegak lurus), dan <strong>c</strong> adalah hipotenusa (sisi miring), lengkapi persamaan berikut:</p>
                            </div>
                        </div>

                        <div class="bg-white/10 p-6 rounded-2xl border border-white/15 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xl sm:text-2xl font-display font-extrabold">
                            <select id="formula-part-1" class="bg-navy-950 border-2 border-sky-400 text-gold-400 rounded-xl px-4 py-2 focus:outline-none">
                                <option value="" ${fp.part1 === '' ? 'selected' : ''}>Pilih...</option>
                                <option value="a²" ${fp.part1 === 'a²' ? 'selected' : ''}>a²</option>
                                <option value="c²" ${fp.part1 === 'c²' ? 'selected' : ''}>c²</option>
                                <option value="a" ${fp.part1 === 'a' ? 'selected' : ''}>a</option>
                            </select>

                            <span class="text-sky-300">+</span>

                            <select id="formula-part-2" class="bg-navy-950 border-2 border-sky-400 text-gold-400 rounded-xl px-4 py-2 focus:outline-none">
                                <option value="" ${fp.part2 === '' ? 'selected' : ''}>Pilih...</option>
                                <option value="b²" ${fp.part2 === 'b²' ? 'selected' : ''}>b²</option>
                                <option value="c²" ${fp.part2 === 'c²' ? 'selected' : ''}>c²</option>
                                <option value="b" ${fp.part2 === 'b' ? 'selected' : ''}>b</option>
                            </select>

                            <span class="text-sky-300">=</span>

                            <select id="formula-part-3" class="bg-navy-950 border-2 border-gold-400 text-gold-400 rounded-xl px-4 py-2 focus:outline-none">
                                <option value="" ${fp.part3 === '' ? 'selected' : ''}>Pilih...</option>
                                <option value="c²" ${fp.part3 === 'c²' ? 'selected' : ''}>c²</option>
                                <option value="a²" ${fp.part3 === 'a²' ? 'selected' : ''}>a²</option>
                                <option value="c" ${fp.part3 === 'c' ? 'selected' : ''}>c</option>
                            </select>
                        </div>

                        <div class="flex justify-center">
                            <button onclick="checkGeneralizationFormula()" class="px-7 py-3 rounded-xl bg-gold-400 hover:bg-gold-500 text-navy-950 font-display font-bold text-sm shadow-md transition-all">
                                <i class="fa-solid fa-award mr-1.5"></i> Kunci Kesimpulan Rumus
                            </button>
                        </div>

                        ${appState.formulaVerified ? `
                            <div class="p-4 rounded-2xl ${fp.part1 === 'a²' && fp.part2 === 'b²' && fp.part3 === 'c²' ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-100' : 'bg-rose-500/20 border border-rose-400 text-rose-100'} text-sm text-center">
                                ${fp.part1 === 'a²' && fp.part2 === 'b²' && fp.part3 === 'c²'
                                    ? '<strong>Sempurna! a² + b² = c²</strong> — Kamu telah berhasil menemukan Teorema Pythagoras secara mandiri!'
                                    : 'Susunan rumus belum tepat. Ingat: jumlah kuadrat kedua sisi penyiku (a² + b²) sama dengan kuadrat sisi miring (c²).'}
                            </div>
                        ` : ''}
                    </div>

                    <!-- Rangkuman Konsep & Penerapan Kehidupan Sehari-hari -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-3">
                            <h3 class="font-display font-bold text-lg text-navy-900 flex items-center gap-2">
                                <i class="fa-solid fa-book-bookmark text-skybrand-600"></i>
                                Rangkuman Teorema Pythagoras
                            </h3>
                            <p class="text-sm text-slate-700 leading-relaxed">
                                Pada setiap <strong>segitiga siku-siku</strong>, berlaku bahwa kuadrat panjang sisi miring (hipotenusa) sama dengan jumlah kuadrat panjang kedua sisi yang saling tegak lurus:
                            </p>
                            <div class="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-center font-display font-extrabold text-xl text-navy-900">
                                a² + b² = c²
                            </div>
                            <ul class="text-xs text-slate-600 space-y-1.5 pt-1">
                                <li>• <strong>a</strong> dan <strong>b</strong> = panjang kedua sisi yang saling tegak lurus (sisi penyiku).</li>
                                <li>• <strong>c</strong> = panjang sisi miring atau hipotenusa (selalu di depan sudut 90°).</li>
                                <li>• Turunan rumus: <strong>c = √(a² + b²)</strong>, <strong>a = √(c² - b²)</strong>, <strong>b = √(c² - a²)</strong>.</li>
                            </ul>
                        </div>

                        <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-3">
                            <h3 class="font-display font-bold text-lg text-navy-900 flex items-center gap-2">
                                <i class="fa-solid fa-city text-emerald-600"></i>
                                Penerapan dalam Kehidupan Nyata
                            </h3>
                            <div class="space-y-2.5 text-xs sm:text-sm text-slate-700">
                                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                                    <strong class="text-navy-900">1. Arsitektur & Konstruksi:</strong> Tukang bangunan menggunakan perbandingan sisi (3 : 4 : 5) untuk memastikan sudut pondasi rumah benar-benar siku-siku (90°).
                                </div>
                                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                                    <strong class="text-navy-900">2. Navigasi & Penerbangan:</strong> Menghitung jarak terpendek antara dua titik koordinat arah mata angin (Utara-Timur atau Selatan-Barat).
                                </div>
                                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                                    <strong class="text-navy-900">3. Pengukuran Tinggi:</strong> Menentukan tinggi tiang bendera, gedung, atau tembok menggunakan tangga maupun tali kawat penyangga.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        function checkGeneralizationFormula() {
            appState.formulaParts.part1 = document.getElementById('formula-part-1').value;
            appState.formulaParts.part2 = document.getElementById('formula-part-2').value;
            appState.formulaParts.part3 = document.getElementById('formula-part-3').value;
            appState.formulaVerified = true;
            saveState();
            renderCurrentPage();
        }

        // -------------------------------------------------------------------------
        // HALAMAN 8: MATERI INTI TEOREMA PYTHAGORAS
        // -------------------------------------------------------------------------
        function renderPage8_CoreMaterial() {
            return `
                <div class="space-y-6">
                    <!-- Header Materi Inti -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Mindful')}
                            <span class="text-xs font-bold text-skybrand-700 bg-sky-100 px-3 py-1 rounded-full">Pendalaman Konsep • Materi Inti</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            Materi Inti: Teorema Pythagoras
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Setelah menemukan polanya sendiri melalui tahapan <em>Guided Discovery Learning</em>, mari kita mantapkan pemahaman konsep formal Teorema Pythagoras berikut ini!
                        </p>
                    </div>

                    <!-- 1. Pengertian & Syarat Penggunaan -->
                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div class="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-5">
                            <div>
                                <span class="px-3 py-1 rounded-full bg-navy-900 text-gold-400 text-xs font-bold">Konsep Dasar</span>
                                <h2 class="font-display font-bold text-xl text-navy-900 mt-2">
                                    Apa itu Teorema Pythagoras?
                                </h2>
                                <p class="text-sm text-slate-700 leading-relaxed mt-2">
                                    <strong>Teorema Pythagoras</strong> adalah aturan matematika yang menyatakan bahwa pada setiap <strong>segitiga siku-siku</strong>, kuadrat panjang sisi miring (hipotenusa) sama dengan jumlah kuadrat panjang kedua sisi siku-sikunya.
                                </p>
                            </div>

                            <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                                <h3 class="font-display font-bold text-sm text-amber-900 flex items-center gap-2">
                                    <i class="fa-solid fa-triangle-exclamation text-amber-600"></i>
                                    Syarat Utama Penggunaan Teorema Pythagoras
                                </h3>
                                <p class="text-xs sm:text-sm text-amber-950 leading-relaxed">
                                    Teorema Pythagoras <strong>HANYA BERLAKU pada segitiga siku-siku</strong> (segitiga yang salah satu besar sudutnya tepat <strong>90°</strong>). Teorema ini tidak dapat langsung digunakan pada segitiga lancip maupun segitiga tumpul.
                                </p>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div class="p-4 rounded-2xl bg-sky-50 border border-sky-200">
                                    <h4 class="font-display font-bold text-sm text-navy-900 mb-1">
                                        1. Sisi Siku-Siku (a dan b)
                                    </h4>
                                    <p class="text-xs text-slate-700 leading-relaxed">
                                        Dua sisi pada segitiga siku-siku yang saling berpotongan tegak lurus membentuk sudut <strong>90°</strong> (sering disebut sisi alas dan sisi tegak).
                                    </p>
                                </div>

                                <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                                    <h4 class="font-display font-bold text-sm text-navy-900 mb-1">
                                        2. Sisi Miring / Hipotenusa (c)
                                    </h4>
                                    <p class="text-xs text-slate-700 leading-relaxed">
                                        Sisi yang terletak tepat <strong>di hadapan sudut siku-siku (90°)</strong> dan selalu menjadi <strong>sisi terpanjang</strong> pada segitiga siku-siku.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- Ilustrasi Segitiga Siku-Siku & Keterangan Sisi -->
                        <div class="lg:col-span-5 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between">
                            <div>
                                <h3 class="font-display font-bold text-base text-navy-900 mb-1 text-center">
                                    Anatomi Segitiga Siku-Siku ABC
                                </h3>
                                <p class="text-xs text-slate-500 text-center mb-3">
                                    Siku-siku di titik B (∠B = 90°)
                                </p>
                            </div>

                            <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                <svg viewBox="0 0 320 260" class="w-full h-auto">
                                    <!-- Segitiga Siku-Siku -->
                                    <polygon points="75,45 75,205 255,205" fill="rgba(14,165,233,0.14)" stroke="#0f1c38" stroke-width="3" stroke-linejoin="round"/>
                                    
                                    <!-- Tanda Sudut Siku-Siku 90 Derajat -->
                                    <polyline points="75,183 97,183 97,205" fill="none" stroke="#0284c7" stroke-width="2.5"/>
                                    <text x="104" y="196" fill="#0284c7" font-size="11" font-weight="bold">90°</text>

                                    <!-- Titik Sudut A, B, C -->
                                    <circle cx="75" cy="45" r="4.5" fill="#0f1c38"/>
                                    <text x="62" y="42" fill="#0f1c38" font-size="14" font-weight="bold">A</text>

                                    <circle cx="75" cy="205" r="4.5" fill="#0f1c38"/>
                                    <text x="58" y="218" fill="#0f1c38" font-size="14" font-weight="bold">B</text>

                                    <circle cx="255" cy="205" r="4.5" fill="#0f1c38"/>
                                    <text x="263" y="218" fill="#0f1c38" font-size="14" font-weight="bold">C</text>

                                    <!-- Label Sisi Tegak (a) -->
                                    <rect x="12" y="108" width="54" height="34" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
                                    <text x="39" y="123" fill="#0369a1" font-size="11" font-weight="bold" text-anchor="middle">Sisi a</text>
                                    <text x="39" y="136" fill="#0f1c38" font-size="9" text-anchor="middle">(Penyiku)</text>

                                    <!-- Label Sisi Alas (b) -->
                                    <rect x="125" y="216" width="80" height="34" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
                                    <text x="165" y="231" fill="#0369a1" font-size="11" font-weight="bold" text-anchor="middle">Sisi b</text>
                                    <text x="165" y="244" fill="#0f1c38" font-size="9" text-anchor="middle">(Penyiku)</text>

                                    <!-- Label Hipotenusa (c) -->
                                    <g transform="translate(178, 112) rotate(41.5)">
                                        <rect x="-54" y="-17" width="108" height="32" rx="7" fill="#0f1c38" stroke="#fbbf24" stroke-width="1.5"/>
                                        <text x="0" y="-2" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">Hipotenusa (c)</text>
                                        <text x="0" y="10" fill="#e2e8f0" font-size="8.5" text-anchor="middle">Sisi Terpanjang</text>
                                    </g>
                                </svg>
                            </div>

                            <p class="text-xs text-slate-600 text-center mt-3">
                                Perhatikan bahwa sisi <strong>c</strong> berada tepat di seberang sudut siku-siku <strong>∠B</strong>.
                            </p>
                        </div>
                    </div>

                    <!-- 2. Rumus & Cara Mencari Panjang Sisi -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-6">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <h2 class="font-display font-bold text-xl text-navy-900">
                                    Rumus & Cara Menghitung Panjang Sisi Segitiga Siku-Siku
                                </h2>
                                <p class="text-xs sm:text-sm text-slate-600 mt-1">
                                    Gunakan variasi rumus di bawah ini sesuai dengan sisi mana yang ditanyakan pada soal.
                                </p>
                            </div>
                            <div class="px-5 py-3 rounded-2xl bg-navy-900 text-gold-400 font-display font-extrabold text-lg sm:text-xl text-center shrink-0 shadow-sm">
                                c² = a² + b²
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <!-- Mencari Sisi Miring (c) -->
                            <div class="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3">
                                <div class="flex items-center gap-2.5">
                                    <span class="w-8 h-8 rounded-xl bg-amber-500 text-navy-950 font-display font-bold text-sm flex items-center justify-center">c</span>
                                    <h3 class="font-display font-bold text-navy-900 text-base">Mencari Sisi Miring (c)</h3>
                                </div>
                                <p class="text-xs text-slate-700 leading-relaxed">
                                    Jika panjang kedua sisi siku-siku (<strong>a</strong> dan <strong>b</strong>) diketahui, maka panjang sisi miring dicari dengan <strong>menjumlahkan</strong> kuadrat keduanya:
                                </p>
                                <div class="p-3 rounded-xl bg-white border border-amber-300 text-center font-display font-bold text-navy-900 text-sm">
                                    c² = a² + b²<br>
                                    <span class="text-amber-700 text-base">c = √(a² + b²)</span>
                                </div>
                            </div>

                            <!-- Mencari Sisi Tegak (a) -->
                            <div class="p-5 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-3">
                                <div class="flex items-center gap-2.5">
                                    <span class="w-8 h-8 rounded-xl bg-skybrand-600 text-white font-display font-bold text-sm flex items-center justify-center">a</span>
                                    <h3 class="font-display font-bold text-navy-900 text-base">Mencari Sisi Siku-Siku (a)</h3>
                                </div>
                                <p class="text-xs text-slate-700 leading-relaxed">
                                    Jika panjang sisi miring (<strong>c</strong>) dan sisi alas (<strong>b</strong>) diketahui, maka panjang sisi <strong>a</strong> dicari dengan <strong>mengurangkan</strong> kuadrat sisi miring oleh kuadrat sisi alas:
                                </p>
                                <div class="p-3 rounded-xl bg-white border border-sky-300 text-center font-display font-bold text-navy-900 text-sm">
                                    a² = c² − b²<br>
                                    <span class="text-skybrand-600 text-base">a = √(c² − b²)</span>
                                </div>
                            </div>

                            <!-- Mencari Sisi Alas (b) -->
                            <div class="p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-3">
                                <div class="flex items-center gap-2.5">
                                    <span class="w-8 h-8 rounded-xl bg-emerald-600 text-white font-display font-bold text-sm flex items-center justify-center">b</span>
                                    <h3 class="font-display font-bold text-navy-900 text-base">Mencari Sisi Siku-Siku (b)</h3>
                                </div>
                                <p class="text-xs text-slate-700 leading-relaxed">
                                    Jika panjang sisi miring (<strong>c</strong>) dan sisi tegak (<strong>a</strong>) diketahui, maka panjang sisi <strong>b</strong> dicari dengan <strong>mengurangkan</strong> kuadrat sisi miring oleh kuadrat sisi tegak:
                                </p>
                                <div class="p-3 rounded-xl bg-white border border-emerald-300 text-center font-display font-bold text-navy-900 text-sm">
                                    b² = c² − a²<br>
                                    <span class="text-emerald-700 text-base">b = √(c² − a²)</span>
                                </div>
                            </div>
                        </div>

                        <!-- Tips Cepat Mengingat -->
                        <div class="p-4 rounded-2xl bg-navy-900 text-white flex items-start gap-3 text-xs sm:text-sm">
                            <i class="fa-solid fa-lightbulb text-gold-400 text-lg mt-0.5"></i>
                            <div>
                                <strong class="text-gold-400">Tips Mudah Mengingat:</strong> Jika yang dicari adalah <strong>sisi terpanjang (hipotenusa)</strong>, operasinya adalah <strong>ditambah (+)</strong>. Jika yang dicari adalah <strong>sisi penyiku (lebih pendek)</strong>, operasinya adalah <strong>dikurang (−)</strong>.
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // -------------------------------------------------------------------------
        // HALAMAN 9: CONTOH SOAL DAN PENERAPAN KEHIDUPAN SEHARI-HARI
        // -------------------------------------------------------------------------
        function renderPage9_ExamplesAndApplications() {
            return `
                <div class="space-y-6">
                    <!-- Header Contoh Soal & Penerapan -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            ${getDeepLearningBadgeHTML('Meaningful')}
                            <span class="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">Aplikasi Nyata • Kelas VIII</span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
                            Contoh Soal & Penerapan Teorema Pythagoras
                        </h1>
                        <p class="text-slate-600 text-sm sm:text-base">
                            Pelajari bagaimana Teorema Pythagoras digunakan untuk memecahkan berbagai persoalan nyata dalam kehidupan sehari-hari melalui langkah penyelesaian yang runtut.
                        </p>
                    </div>

                    <!-- CONTOH 1: TANGGA BERSANDAR PADA DINDING -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex items-center gap-3 mb-4">
                            <span class="px-3.5 py-1.5 rounded-xl bg-navy-900 text-gold-400 font-display font-bold text-xs">Contoh 1 • Mencari Sisi Tegak</span>
                            <h2 class="font-display font-bold text-lg sm:text-xl text-navy-900">Tangga yang Disandarkan pada Dinding</h2>
                        </div>

                        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <!-- Ilustrasi SVG Tangga -->
                            <div class="lg:col-span-5 bg-sky-50/70 p-4 rounded-2xl border border-sky-200">
                                <svg viewBox="0 0 320 240" class="w-full h-auto">
                                    <!-- Lantai -->
                                    <rect x="0" y="205" width="320" height="35" fill="#cbd5e1" rx="4"/>
                                    <line x1="0" y1="205" x2="320" y2="205" stroke="#475569" stroke-width="2.5"/>
                                    <!-- Dinding -->
                                    <rect x="35" y="25" width="40" height="180" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
                                    <text x="55" y="115" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle" transform="rotate(-90 55 115)">Tinggi Dinding (t)</text>
                                    <!-- Segitiga Siku-Siku -->
                                    <polygon points="75,45 75,205 195,205" fill="rgba(14,165,233,0.16)" stroke="#0284c7" stroke-width="2" stroke-dasharray="5 3"/>
                                    <polyline points="75,189 91,189 91,205" fill="none" stroke="#0f1c38" stroke-width="2"/>
                                    <!-- Tangga -->
                                    <line x1="75" y1="45" x2="195" y2="205" stroke="#d97706" stroke-width="6" stroke-linecap="round"/>
                                    <g transform="translate(152, 114) rotate(53)">
                                        <rect x="-46" y="-11" width="92" height="20" rx="5" fill="#0f1c38"/>
                                        <text x="0" y="3" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">Tangga = 10 m</text>
                                    </g>
                                    <!-- Jarak Lantai -->
                                    <text x="135" y="225" fill="#0f1c38" font-size="11" font-weight="bold" text-anchor="middle">Jarak = 6 m</text>
                                </svg>
                            </div>

                            <!-- Soal & Langkah Penyelesaian -->
                            <div class="lg:col-span-7 space-y-4">
                                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800">
                                    <strong>Soal:</strong> Sebuah tangga dengan panjang <strong>10 meter</strong> disandarkan pada dinding tembok. Jika jarak ujung bawah tangga ke dinding adalah <strong>6 meter</strong>, berapakah tinggi dinding yang dicapai oleh ujung atas tangga?
                                </div>

                                <div class="space-y-2 text-xs sm:text-sm text-slate-700 bg-sky-50/50 p-4 rounded-2xl border border-sky-100">
                                    <p class="font-display font-bold text-navy-900">Langkah Penyelesaian:</p>
                                    <p><strong>1. Identifikasi sisi:</strong> Panjang tangga adalah sisi miring (<strong>c = 10 m</strong>), jarak ke dinding adalah sisi alas (<strong>b = 6 m</strong>), dan tinggi dinding adalah sisi tegak (<strong>t</strong>).</p>
                                    <p><strong>2. Gunakan rumus sisi tegak:</strong></p>
                                    <div class="pl-4 font-mono text-xs sm:text-sm text-navy-900 space-y-1">
                                        <div>t² = c² − b²</div>
                                        <div>t² = 10² − 6²</div>
                                        <div>t² = 100 − 36 = 64</div>
                                        <div>t = √64 = <strong>8 meter</strong></div>
                                    </div>
                                    <p class="text-emerald-800 font-semibold pt-1">
                                        Jadi, tinggi dinding yang dicapai ujung atas tangga adalah 8 meter.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- CONTOH 2: DIAGONAL PERSEGI PANJANG -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex items-center gap-3 mb-4">
                            <span class="px-3.5 py-1.5 rounded-xl bg-skybrand-600 text-white font-display font-bold text-xs">Contoh 2 • Mencari Hipotenusa</span>
                            <h2 class="font-display font-bold text-lg sm:text-xl text-navy-900">Menghitung Panjang Diagonal Persegi Panjang</h2>
                        </div>

                        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <!-- Ilustrasi SVG Diagonal Lapangan -->
                            <div class="lg:col-span-5 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
                                <svg viewBox="0 0 320 220" class="w-full h-auto">
                                    <!-- Persegi Panjang Lapangan -->
                                    <rect x="45" y="35" width="230" height="135" fill="rgba(16,185,129,0.18)" stroke="#059669" stroke-width="2.5" rx="4"/>
                                    <!-- Sudut Siku-Siku -->
                                    <polyline points="45,154 61,154 61,170" fill="none" stroke="#0f1c38" stroke-width="2"/>
                                    <!-- Garis Diagonal -->
                                    <line x1="45" y1="35" x2="275" y2="170" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="7 4"/>
                                    <!-- Label Diagonal -->
                                    <g transform="translate(160, 96) rotate(30.4)">
                                        <rect x="-46" y="-11" width="92" height="20" rx="5" fill="#0f1c38"/>
                                        <text x="0" y="3" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">Diagonal (d) = ?</text>
                                    </g>
                                    <!-- Label Panjang & Lebar -->
                                    <text x="160" y="190" fill="#0f1c38" font-size="11" font-weight="bold" text-anchor="middle">Panjang (p) = 16 m</text>
                                    <text x="28" y="105" fill="#0f1c38" font-size="11" font-weight="bold" text-anchor="middle" transform="rotate(-90 28 105)">Lebar (l) = 12 m</text>
                                </svg>
                            </div>

                            <!-- Soal & Langkah Penyelesaian -->
                            <div class="lg:col-span-7 space-y-4">
                                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800">
                                    <strong>Soal:</strong> Sebuah taman sekolah berbentuk persegi panjang memiliki ukuran panjang <strong>16 meter</strong> dan lebar <strong>12 meter</strong>. Jika akan dibuat jalan setapak lurus mengikuti garis diagonal taman, berapakah panjang jalan setapak tersebut?
                                </div>

                                <div class="space-y-2 text-xs sm:text-sm text-slate-700 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                                    <p class="font-display font-bold text-navy-900">Langkah Penyelesaian:</p>
                                    <p><strong>1. Identifikasi sisi:</strong> Garis diagonal membagi persegi panjang menjadi dua segitiga siku-siku. Panjang (<strong>p = 16 m</strong>) dan lebar (<strong>l = 12 m</strong>) adalah sisi penyiku, sedangkan diagonal (<strong>d</strong>) adalah sisi miring.</p>
                                    <p><strong>2. Gunakan rumus sisi miring:</strong></p>
                                    <div class="pl-4 font-mono text-xs sm:text-sm text-navy-900 space-y-1">
                                        <div>d² = p² + l²</div>
                                        <div>d² = 16² + 12²</div>
                                        <div>d² = 256 + 144 = 400</div>
                                        <div>d = √400 = <strong>20 meter</strong></div>
                                    </div>
                                    <p class="text-emerald-800 font-semibold pt-1">
                                        Jadi, panjang jalan setapak diagonal taman adalah 20 meter.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- CONTOH 3: MENENTUKAN JARAK ANTARA DUA TITIK -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex items-center gap-3 mb-4">
                            <span class="px-3.5 py-1.5 rounded-xl bg-amber-500 text-navy-950 font-display font-bold text-xs">Contoh 3 • Jarak Dua Titik</span>
                            <h2 class="font-display font-bold text-lg sm:text-xl text-navy-900">Menentukan Jarak Terdekat Antara Dua Titik / Lokasi</h2>
                        </div>

                        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <!-- Ilustrasi SVG Rute & Jarak Dua Titik -->
                            <div class="lg:col-span-5 bg-indigo-50/60 p-4 rounded-2xl border border-indigo-200">
                                <svg viewBox="0 0 320 230" class="w-full h-auto">
                                    <!-- Grid Koordinat Tipis -->
                                    <line x1="60" y1="30" x2="60" y2="195" stroke="#cbd5e1" stroke-width="1.5"/>
                                    <line x1="45" y1="180" x2="275" y2="180" stroke="#cbd5e1" stroke-width="1.5"/>

                                    <!-- Lintasan Utara lalu Timur -->
                                    <line x1="75" y1="175" x2="75" y2="55" stroke="#0284c7" stroke-width="3"/>
                                    <line x1="75" y1="55" x2="235" y2="55" stroke="#0284c7" stroke-width="3"/>

                                    <!-- Sudut Siku-Siku -->
                                    <polyline points="75,71 91,71 91,55" fill="none" stroke="#0f1c38" stroke-width="2"/>

                                    <!-- Garis Jarak Terdekat A ke B -->
                                    <line x1="75" y1="175" x2="235" y2="55" stroke="#e11d48" stroke-width="3.5" stroke-dasharray="6 4"/>

                                    <!-- Titik Awal A & Tujuan B -->
                                    <circle cx="75" cy="175" r="6" fill="#0f1c38"/>
                                    <text x="75" y="195" fill="#0f1c38" font-size="11" font-weight="bold" text-anchor="middle">Titik A (Rumah)</text>

                                    <circle cx="235" cy="55" r="6" fill="#e11d48"/>
                                    <text x="235" y="42" fill="#be123c" font-size="11" font-weight="bold" text-anchor="middle">Titik B (Sekolah)</text>

                                    <!-- Keterangan Jarak -->
                                    <text x="44" y="118" fill="#0369a1" font-size="10.5" font-weight="bold" text-anchor="middle">3 km</text>
                                    <text x="155" y="44" fill="#0369a1" font-size="10.5" font-weight="bold" text-anchor="middle">4 km</text>

                                    <g transform="translate(166, 126) rotate(-36.8)">
                                        <rect x="-42" y="-10" width="84" height="19" rx="5" fill="#be123c"/>
                                        <text x="0" y="3" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">Jarak AB = ?</text>
                                    </g>
                                </svg>
                            </div>

                            <!-- Soal & Langkah Penyelesaian -->
                            <div class="lg:col-span-7 space-y-4">
                                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800">
                                    <strong>Soal:</strong> Dina bersepeda dari rumah (<strong>Titik A</strong>) ke arah utara sejauh <strong>3 km</strong>, lalu berbelok tegak lurus ke arah timur sejauh <strong>4 km</strong> hingga tiba di sekolah (<strong>Titik B</strong>). Berapakah jarak terdekat (garis lurus) antara rumah dan sekolah Dina?
                                </div>

                                <div class="space-y-2 text-xs sm:text-sm text-slate-700 bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100">
                                    <p class="font-display font-bold text-navy-900">Langkah Penyelesaian:</p>
                                    <p><strong>1. Identifikasi sisi:</strong> Arah utara dan arah timur saling tegak lurus membentuk sudut 90°. Perpindahan ke utara (<strong>3 km</strong>) dan ke timur (<strong>4 km</strong>) adalah sisi penyiku, sedangkan jarak lurus AB adalah hipotenusa.</p>
                                    <p><strong>2. Gunakan rumus Teorema Pythagoras:</strong></p>
                                    <div class="pl-4 font-mono text-xs sm:text-sm text-navy-900 space-y-1">
                                        <div>AB² = 3² + 4²</div>
                                        <div>AB² = 9 + 16 = 25</div>
                                        <div>AB = √25 = <strong>5 km</strong></div>
                                    </div>
                                    <p class="text-emerald-800 font-semibold pt-1">
                                        Jadi, jarak terdekat antara rumah (Titik A) dan sekolah (Titik B) adalah 5 km.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // -------------------------------------------------------------------------
        // HALAMAN 10: LATIHAN DAN EVALUASI (KUIS INTERAKTIF 10 SOAL)
        // -------------------------------------------------------------------------
        function renderPage10_Evaluation() {
            if (appState.quizSubmitted) {
                return renderQuizReviewMode();
            }

            const qIdx = appState.quizCurrentIndex;
            const q = quizQuestions[qIdx];
            const selectedOpt = appState.quizUserAnswers[qIdx];
            const answeredCount = appState.quizUserAnswers.filter(x => x !== null).length;

            const levelBadgeColors = {
                'Mudah': 'bg-emerald-100 text-emerald-800',
                'Sedang': 'bg-amber-100 text-amber-800',
                'Sulit': 'bg-rose-100 text-rose-800'
            };

            return `
                <div class="space-y-6">
                    <!-- Header Evaluasi -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
                            ${getDeepLearningBadgeHTML('Joyful')}
                            <span class="text-xs font-bold text-navy-900 bg-sky-100 px-3 py-1 rounded-full">
                                Terjawab: ${answeredCount} / 10 Soal
                            </span>
                        </div>
                        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mb-1">
                            Latihan & Evaluasi Pemahaman
                        </h1>
                        <p class="text-slate-600 text-sm">
                            Jawablah 10 soal pilihan ganda berikut (tingkat Mudah, Sedang, dan Sulit) untuk menguji penguasaanmu terhadap Teorema Pythagoras.
                        </p>

                        <!-- Navigasi Nomor Soal (1-10) -->
                        <div class="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-100">
                            ${quizQuestions.map((_, i) => {
                                const isCurr = i === qIdx;
                                const isAns = appState.quizUserAnswers[i] !== null;
                                let btnCls = 'w-9 h-9 rounded-xl font-display font-bold text-xs transition-all ';
                                if (isCurr) {
                                    btnCls += 'bg-navy-900 text-gold-400 ring-2 ring-gold-400';
                                } else if (isAns) {
                                    btnCls += 'bg-skybrand-600 text-white';
                                } else {
                                    btnCls += 'bg-slate-100 text-slate-600 hover:bg-slate-200';
                                }
                                return `<button onclick="jumpToQuizQuestion(${i})" class="${btnCls}">${i + 1}</button>`;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Kartu Soal Aktif -->
                    <div class="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-6">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="font-display font-bold text-sm text-skybrand-600">
                                Soal Nomor ${qIdx + 1} dari 10
                            </span>
                            <div class="flex items-center gap-2">
                                <span class="px-3 py-1 rounded-full text-xs font-bold ${levelBadgeColors[q.level]}">
                                    Tingkat: ${q.level}
                                </span>
                                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                    ${q.category}
                                </span>
                            </div>
                        </div>

                        <p class="text-base sm:text-lg font-semibold text-navy-900 leading-relaxed">
                            ${q.question}
                        </p>

                        <!-- 4 Pilihan Jawaban -->
                        <div class="space-y-3">
                            ${q.options.map((optText, optIdx) => {
                                const letters = ['A', 'B', 'C', 'D'];
                                const isSelected = selectedOpt === optIdx;
                                return `
                                    <button onclick="selectQuizOption(${optIdx})"
                                        class="w-full p-4 rounded-2xl border-2 text-left flex items-center gap-3.5 transition-all ${isSelected ? 'border-navy-900 bg-sky-50 shadow-xs' : 'border-slate-200 hover:border-skybrand-500 bg-white'}">
                                        <span class="w-8 h-8 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${isSelected ? 'bg-navy-900 text-gold-400' : 'bg-slate-100 text-slate-700'}">
                                            ${letters[optIdx]}
                                        </span>
                                        <span class="text-sm sm:text-base font-medium text-slate-800">${optText}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        <!-- Kontrol Soal Sebelumnya / Selanjutnya / Selesai -->
                        <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                            <button onclick="jumpToQuizQuestion(${qIdx - 1})" ${qIdx === 0 ? 'disabled' : ''}
                                class="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs sm:text-sm hover:bg-slate-200 disabled:opacity-40">
                                <i class="fa-solid fa-chevron-left mr-1"></i> Soal Sebelumnya
                            </button>

                            ${qIdx < quizQuestions.length - 1 ? `
                                <button onclick="jumpToQuizQuestion(${qIdx + 1})"
                                    class="px-5 py-2.5 rounded-xl bg-skybrand-600 hover:bg-skybrand-500 text-white font-semibold text-xs sm:text-sm shadow-xs">
                                    Soal Selanjutnya <i class="fa-solid fa-chevron-right ml-1"></i>
                                </button>
                            ` : `
                                <button onclick="submitQuizEvaluation()"
                                    class="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xs sm:text-sm shadow-md">
                                    <i class="fa-solid fa-paper-plane mr-1.5"></i> Selesai & Lihat Pembahasan
                                </button>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }

        function selectQuizOption(optIdx) {
            appState.quizUserAnswers[appState.quizCurrentIndex] = optIdx;
            saveState();
            renderCurrentPage();
        }

        function jumpToQuizQuestion(idx) {
            if (idx < 0 || idx >= quizQuestions.length) return;
            appState.quizCurrentIndex = idx;
            saveState();
            renderCurrentPage();
        }

        function submitQuizEvaluation() {
            const unanswered = appState.quizUserAnswers.filter(x => x === null).length;
            if (unanswered > 0) {
                showToast(`Masih ada ${unanswered} soal yang belum kamu pilih jawabannya. Lengkapi semua nomor soal (1–10) ya!`, 'error');
                return;
            }
            appState.quizSubmitted = true;
            saveState();
            renderCurrentPage();
            showToast('Evaluasi selesai! Berikut hasil dan pembahasan lengkap setiap soal.', 'success');
        }

        function resetQuizEvaluation() {
            appState.quizCurrentIndex = 0;
            appState.quizUserAnswers = Array(10).fill(null);
            appState.quizSubmitted = false;
            saveState();
            renderCurrentPage();
        }

        function renderQuizReviewMode() {
            const stats = calculateQuizScore();
            const letters = ['A', 'B', 'C', 'D'];

            return `
                <div class="space-y-6">
                    <!-- Ringkasan Skor Kuis -->
                    <div class="bg-navy-900 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div class="space-y-2 text-center sm:text-left">
                            <span class="px-3 py-1 rounded-full bg-gold-400/20 text-gold-400 text-xs font-bold">
                                Evaluasi Selesai
                            </span>
                            <h2 class="font-display text-2xl sm:text-3xl font-extrabold">
                                Skor Evaluasimu: <span class="text-gold-400">${stats.score} / 100</span>
                            </h2>
                            <p class="text-sm text-sky-200">
                                Benar: <strong>${stats.correctCount} soal</strong> • Salah: <strong>${stats.wrongCount} soal</strong>
                            </p>
                        </div>

                        <div class="flex flex-wrap justify-center gap-3">
                            <button onclick="resetQuizEvaluation()" class="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs sm:text-sm transition-all">
                                <i class="fa-solid fa-rotate-right mr-1.5"></i> Ulangi Kuis
                            </button>
                            <button onclick="navigateTo(11)" class="px-6 py-3 rounded-xl bg-gold-400 hover:bg-gold-500 text-navy-950 font-display font-bold text-xs sm:text-sm shadow-md transition-all">
                                <i class="fa-solid fa-trophy mr-1.5"></i> Lihat Rapor Hasil Belajar
                            </button>
                        </div>
                    </div>

                    <!-- Pembahasan Lengkap 10 Soal -->
                    <div class="space-y-4">
                        <h3 class="font-display font-bold text-xl text-navy-900">Pembahasan Setiap Soal</h3>
                        ${quizQuestions.map((q, idx) => {
                            const userAns = appState.quizUserAnswers[idx];
                            const isRight = userAns === q.correct;

                            return `
                                <div class="bg-white p-6 rounded-3xl shadow-sm border-2 ${isRight ? 'border-emerald-200' : 'border-rose-200'} space-y-3">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="font-display font-bold text-sm text-navy-900">Soal #${idx + 1} (${q.level})</span>
                                        <span class="px-3 py-1 rounded-full text-xs font-bold ${isRight ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                                            ${isRight ? '<i class="fa-solid fa-check mr-1"></i> Jawaban Benar' : '<i class="fa-solid fa-xmark mr-1"></i> Jawaban Kurang Tepat'}
                                        </span>
                                    </div>

                                    <p class="text-sm sm:text-base font-semibold text-slate-800">${q.question}</p>

                                    <div class="text-xs sm:text-sm space-y-1 bg-slate-50 p-3.5 rounded-2xl">
                                        <p class="${isRight ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}">
                                            Jawaban Kamu: ${userAns !== null ? `${letters[userAns]}. ${q.options[userAns]}` : 'Tidak dijawab'}
                                        </p>
                                        <p class="text-emerald-800 font-bold">
                                            Kunci Jawaban: ${letters[q.correct]}. ${q.options[q.correct]}
                                        </p>
                                    </div>

                                    <div class="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-100 text-xs sm:text-sm text-slate-700">
                                        <strong class="text-navy-900">Pembahasan:</strong> ${q.explanation}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }

        function calculateQuizScore() {
            let correctCount = 0;
            quizQuestions.forEach((q, idx) => {
                if (appState.quizUserAnswers[idx] === q.correct) {
                    correctCount++;
                }
            });
            const wrongCount = quizQuestions.length - correctCount;
            const score = correctCount * 10;
            return { correctCount, wrongCount, score, percentage: score };
        }

        // -------------------------------------------------------------------------
        // HALAMAN 11: HASIL PEMBELAJARAN (RAPOR AKHIR SISWA)
        // -------------------------------------------------------------------------
        function renderPage11_Results() {
            const stats = calculateQuizScore();
            const hasTakenQuiz = appState.quizSubmitted;

            let motivationTitle = 'Terus Semangat Menjelajah!';
            let motivationMsg = 'Kamu sudah menyelesaikan alur penemuan Teorema Pythagoras. Jangan lupa kerjakan kuis evaluasi 10 soal untuk melihat skor akhirmu secara lengkap!';
            let badgeColor = 'bg-sky-100 text-skybrand-700';

            if (hasTakenQuiz) {
                if (stats.score >= 85) {
                    motivationTitle = 'Predikat: Penemu Matematika Unggul! 🌟';
                    motivationMsg = 'Luar biasa! Pemahamanmu tentang Teorema Pythagoras dan penerapannya dalam kehidupan nyata sangat mendalam. Pertahankan rasa ingin tahumu dalam belajar matematika!';
                    badgeColor = 'bg-emerald-100 text-emerald-800';
                } else if (stats.score >= 70) {
                    motivationTitle = 'Predikat: Penjelajah Matematika Hebat! 👏';
                    motivationMsg = 'Bagus sekali! Kamu sudah memahami konsep dasar dan perhitungan Teorema Pythagoras dengan baik. Tinjau kembali beberapa pembahasan soal agar pemahamanmu makin sempurna.';
                    badgeColor = 'bg-amber-100 text-amber-800';
                } else {
                    motivationTitle = 'Predikat: Terus Berlatih & Pantang Menyerah! 💪';
                    motivationMsg = 'Setiap penemu hebat selalu belajar dari proses mencoba. Yuk, pelajari kembali tahap eksplorasi visual dan pembahasan soal, lalu coba ulangi kuis untuk meningkatkan skormu!';
                    badgeColor = 'bg-rose-100 text-rose-800';
                }
            }

            return `
                <div class="space-y-6">
                    <!-- Kartu Sertifikat / Rapor Hasil Belajar -->
                    <div class="bg-white rounded-3xl shadow-md border border-slate-200/80 overflow-hidden">
                        <div class="bg-gradient-to-r from-navy-950 via-navy-900 to-skybrand-900 text-white p-6 sm:p-10 text-center relative">
                            <div class="w-16 h-16 rounded-2xl bg-gold-400 text-navy-950 flex items-center justify-center mx-auto mb-4 shadow-lg text-3xl">
                                <i class="fa-solid fa-trophy"></i>
                            </div>
                            <span class="px-3.5 py-1 rounded-full bg-white/10 text-gold-400 text-xs font-bold uppercase tracking-wider">
                                Laporan Hasil Belajar Siswa
                            </span>
                            <h1 class="font-display text-2xl sm:text-4xl font-extrabold mt-3">
                                PYTHAGORAS DISCOVERY
                            </h1>
                            <p class="text-sky-200 text-xs sm:text-sm mt-1">
                                Materi Teorema Pythagoras • Kelas VIII SMP/MTs
                            </p>
                        </div>

                        <div class="p-6 sm:p-8 space-y-6">
                            <!-- Input / Edit Nama Siswa -->
                            <div class="max-w-md mx-auto bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                <label for="result-student-name" class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 text-center">
                                    Nama Lengkap Peserta Didik
                                </label>
                                <input type="text" id="result-student-name"
                                    value="${escapeHTML(appState.studentName)}"
                                    oninput="updateStudentName(this.value)"
                                    placeholder="Ketik namamu di sini..."
                                    class="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-center font-display font-bold text-navy-900 text-base focus:outline-none focus:border-skybrand-600">
                            </div>

                            <!-- Statistik Skor Utama -->
                            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div class="p-5 rounded-2xl bg-navy-900 text-white text-center">
                                    <span class="text-xs text-sky-200 block mb-1">Skor Evaluasi</span>
                                    <span class="font-display font-extrabold text-3xl text-gold-400">${hasTakenQuiz ? stats.score : '-'}</span>
                                </div>

                                <div class="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                                    <span class="text-xs text-emerald-700 font-semibold block mb-1">Jawaban Benar</span>
                                    <span class="font-display font-extrabold text-3xl text-emerald-700">${hasTakenQuiz ? stats.correctCount : '-'}</span>
                                </div>

                                <div class="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-center">
                                    <span class="text-xs text-rose-700 font-semibold block mb-1">Jawaban Salah</span>
                                    <span class="font-display font-extrabold text-3xl text-rose-700">${hasTakenQuiz ? stats.wrongCount : '-'}</span>
                                </div>

                                <div class="p-5 rounded-2xl bg-sky-50 border border-sky-200 text-center">
                                    <span class="text-xs text-skybrand-700 font-semibold block mb-1">Persentase</span>
                                    <span class="font-display font-extrabold text-3xl text-navy-900">${hasTakenQuiz ? stats.percentage + '%' : '-'}</span>
                                </div>
                            </div>

                            <!-- Pesan Motivasi & Refleksi -->
                            <div class="p-6 rounded-2xl border border-slate-200 bg-slate-50/70 text-center space-y-2">
                                <span class="inline-block px-3.5 py-1 rounded-full text-xs font-bold ${badgeColor}">
                                    ${motivationTitle}
                                </span>
                                <p class="text-sm sm:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed">
                                    ${motivationMsg}
                                </p>
                            </div>

                            <!-- Tombol Aksi Akhir -->
                            <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
                                ${!hasTakenQuiz ? `
                                    <button onclick="navigateTo(10)" class="px-6 py-3 rounded-xl bg-skybrand-600 hover:bg-skybrand-500 text-white font-display font-bold text-sm shadow-sm">
                                        <i class="fa-solid fa-pen-to-square mr-1.5"></i> Kerjakan Kuis Evaluasi Sekarang
                                    </button>
                                ` : `
                                    <button onclick="resetQuizEvaluation(); navigateTo(10);" class="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm">
                                        <i class="fa-solid fa-rotate-right mr-1.5"></i> Ulangi Kuis Evaluasi
                                    </button>
                                `}
                                <button onclick="navigateTo(0)" class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-gold-400 font-display font-bold text-sm shadow-md">
                                    <i class="fa-solid fa-house mr-1.5"></i> Kembali ke Beranda
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // =========================================================================
        // 7. SANITASI TEKS & INISIALISASI SAAT HALAMAN DIMUAT
        // =========================================================================
        function escapeHTML(str) {
            if (!str) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        window.onload = function () {
            renderSidebar();
            updateGlobalProgressUI();
            renderCurrentPage();
        };
