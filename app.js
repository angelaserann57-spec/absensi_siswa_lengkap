
/* =====================================
   SISTEM INFORMASI ABSENSI SISWA
   UNIVERSITAS / SEKOLAH
   JAVASCRIPT UTAMA
===================================== */

const STORAGE_KEY = "absensiSiswaApp_v1";

// AKUN LOGIN
const USERS = [
    {
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Administrator"
    },
    {
        username: "guru",
        password: "guru123",
        role: "guru",
        name: "Guru"
    },
    {
        username: "siswa",
        password: "siswa123",
        role: "siswa",
        name: "Siswa",
        nis: "1001"
    }
];

// =====================================
// DATA AWAL
// =====================================

function initialData() {
    return {
        students: [
            {
                id: 1,
                nis: "1001",
                name: "Andi Saputra",
                className: "X RPL",
                phone: "081234567890"
            },
            {
                id: 2,
                nis: "1002",
                name: "Budi Santoso",
                className: "XI TKJ",
                phone: "081234567891"
            },
            {
                id: 3,
                nis: "1003",
                name: "Citra Lestari",
                className: "XII RPL",
                phone: "081234567892"
            }
        ],

        teachers: [
            {
                id: 1,
                nip: "198001",
                name: "Ibu Maria",
                subject: "Informatika"
            },
            {
                id: 2,
                nip: "198002",
                name: "Pak Yohanes",
                subject: "Matematika"
            }
        ],

        classes: ["X RPL", "XI TKJ", "XII RPL"],
        attendance: []
    };
}

// =====================================
// PENYIMPANAN DATA
// =====================================

function getData() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (
            saved &&
            saved.students &&
            saved.teachers &&
            saved.classes &&
            saved.attendance
        ) {
            return saved;
        }
    } catch (error) {
        console.error("Data tidak dapat dibaca:", error);
    }

    const data = initialData();
    saveData(data);
    return data;
}

function saveData(data) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
    );
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

// =====================================
// TANGGAL
// =====================================

function today() {
    const d = new Date();

    return `${d.getFullYear()}-${String(
        d.getMonth() + 1
    ).padStart(2, "0")}-${String(
        d.getDate()
    ).padStart(2, "0")}`;
}

function displayDate(value) {
    if (!value) return "-";

    return new Date(
        value + "T00:00:00"
    ).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// =====================================
// LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    if (sessionStorage.getItem("absensiUser")) {
        location.replace("dashboard.html");
    }

    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const username = document
            .getElementById("username")
            .value.trim();

        const password = document
            .getElementById("password")
            .value;

        const user = USERS.find(u =>
            u.username === username &&
            u.password === password
        );

        const message = document.getElementById("loginMessage");

        if (!user) {
            message.textContent =
                "Username atau password tidak sesuai.";
            return;
        }

        message.textContent = "";

        sessionStorage.setItem(
            "absensiUser",
            JSON.stringify(user)
        );

        getData();

        location.href = "dashboard.html";
    });
}

// =====================================
// DASHBOARD
// =====================================

const appContent = document.getElementById("appContent");

if (appContent) {
    startDashboard();
}

function startDashboard() {

    let user;

    try {
        user = JSON.parse(
            sessionStorage.getItem("absensiUser")
        );
    } catch (error) {
        user = null;
    }

    if (!user) {
        location.replace("index.html");
        return;
    }

    document.getElementById("sidebarName").textContent =
        user.name;

    document.getElementById("sidebarRole").textContent =
        user.role.toUpperCase();

    document.getElementById("userAvatar").textContent =
        user.name.charAt(0).toUpperCase();

    document.getElementById("todayLabel").textContent =
        displayDate(today());

    document.getElementById("logoutBtn")
        .addEventListener("click", function() {
            sessionStorage.removeItem("absensiUser");
            location.href = "index.html";
        });

    let menus;

    if (user.role === "admin") {
        menus = [
            ["ringkasan", "Ringkasan"],
            ["students", "Data Siswa"],
            ["teachers", "Data Guru"],
            ["classes", "Data Kelas"],
            ["attendance", "Data Absensi"]
        ];
    } else if (user.role === "guru") {
        menus = [
            ["ringkasan", "Ringkasan"],
            ["inputAbsensi", "Input Absensi"],
            ["attendance", "Rekap Absensi"]
        ];
    } else {
        menus = [
            ["ringkasan", "Ringkasan"],
            ["myAttendance", "Riwayat Absensi"]
        ];
    }

    const nav = document.getElementById("sideNav");

    nav.innerHTML = menus.map((m, i) => `
        <button class="nav-link ${i === 0 ? "active" : ""}"
                data-page="${m[0]}">
            ${m[1]}
        </button>
    `).join("");

    nav.addEventListener("click", function(e) {
        const btn = e.target.closest("[data-page]");

        if (!btn) return;

        nav.querySelectorAll(".nav-link").forEach(x => {
            x.classList.remove("active");
        });

        btn.classList.add("active");

        render(btn.dataset.page);
    });

    render("ringkasan");
}

// =====================================
// TAMPILAN HALAMAN
// =====================================

function render(page) {

    const user = JSON.parse(
        sessionStorage.getItem("absensiUser")
    );

    const data = getData();

    const titles = {
        ringkasan: "Dashboard",
        students: "Data Siswa",
        teachers: "Data Guru",
        classes: "Data Kelas",
        attendance: "Data Absensi",
        inputAbsensi: "Input Absensi",
        myAttendance: "Riwayat Absensi"
    };

    document.getElementById("pageTitle").textContent =
        titles[page] || "Dashboard";

    const root = document.getElementById("appContent");

    if (page === "ringkasan") {

        const todayRows = data.attendance.filter(
            a => a.date === today()
        );

        const own = user.role === "siswa"
            ? data.attendance.filter(a => a.nis === user.nis)
            : todayRows;

        root.innerHTML = `
            <div class="welcome">
                <h2>Selamat datang, ${escapeHTML(user.name)}!</h2>
                <p>
                    Kelola dan pantau informasi kehadiran
                    siswa melalui dashboard ini.
                </p>
            </div>

            <div class="stats">
                ${stat("Jumlah Siswa", data.students.length)}
                ${stat("Jumlah Guru", data.teachers.length)}
                ${stat(
                    user.role === "siswa"
                        ? "Riwayat Saya"
                        : "Absensi Hari Ini",
                    own.length
                )}
                ${stat("Jumlah Kelas", data.classes.length)}
            </div>

            <div class="panel">
                <h2>Informasi Sistem</h2>
                <p class="muted">
                    Admin mengelola data siswa, guru, kelas,
                    dan absensi. Guru menginput kehadiran,
                    sedangkan siswa melihat riwayat absensi.
                </p>
            </div>
        `;

    } else if (page === "students" && user.role === "admin") {
        renderStudents(root, data);

    } else if (page === "teachers" && user.role === "admin") {
        renderTeachers(root, data);

    } else if (page === "classes" && user.role === "admin") {
        renderClasses(root, data);

    } else if (page === "attendance" && user.role !== "siswa") {
        renderAttendance(root, data);

    } else if (page === "inputAbsensi" && user.role === "guru") {
        renderAttendanceForm(root, data);

    } else if (page === "myAttendance" && user.role === "siswa") {
        renderMyAttendance(root, data, user);

    } else {
        root.innerHTML = `
            <div class="panel empty">
                Menu tidak tersedia untuk akun ini.
            </div>
        `;
    }
}

function stat(label, value) {
    return `
        <div class="stat-card">
            <span>${label}</span>
            <strong>${value}</strong>
        </div>
    `;
}

// =====================================
// DATA SISWA
// =====================================

function renderStudents(root, data) {

    root.innerHTML = `
        <div class="panel">
            <h2>Tambah Data Siswa</h2>

            <form id="studentForm" class="inline-form">

                <div>
                    <label>NIS</label>
                    <input name="nis" required>
                </div>

                <div>
                    <label>Nama Siswa</label>
                    <input name="name" required>
                </div>

                <div>
                    <label>Kelas</label>
                    <select name="className" required>
                        ${data.classes.map(c =>
                            `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`
                        ).join("")}
                    </select>
                </div>

                <div>
                    <label>No. HP</label>
                    <input name="phone">
                </div>

                <div class="field-full">
                    <button class="btn btn-primary">
                        Simpan Siswa
                    </button>
                </div>

            </form>
        </div>

        <div class="panel">
            <h2>Daftar Siswa</h2>
            ${studentTable(data)}
        </div>
    `;

    document.getElementById("studentForm")
        .addEventListener("submit", function(e) {

            e.preventDefault();

            const f = new FormData(e.target);
            const d = getData();

            const nis = f.get("nis").trim();

            if (d.students.some(s => s.nis === nis)) {
                alert("NIS sudah digunakan.");
                return;
            }

            d.students.push({
                id: Date.now(),
                nis: nis,
                name: f.get("name").trim(),
                className: f.get("className"),
                phone: f.get("phone").trim()
            });

            saveData(d);
            render("students");
        });

    root.querySelectorAll("[data-delete-student]")
        .forEach(btn => {

            btn.addEventListener("click", function() {

                if (!confirm("Hapus data siswa ini?")) return;

                const d = getData();

                d.students = d.students.filter(
                    s => s.id !== Number(btn.dataset.deleteStudent)
                );

                saveData(d);
                render("students");
            });
        });
}

function studentTable(data) {

    return `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>NIS</th>
                        <th>Nama</th>
                        <th>Kelas</th>
                        <th>No. HP</th>
                        <th>Aksi</th>
                    </tr>
                </thead>

                <tbody>
                    ${data.students.map(s => `
                        <tr>
                            <td>${escapeHTML(s.nis)}</td>
                            <td>${escapeHTML(s.name)}</td>
                            <td>${escapeHTML(s.className)}</td>
                            <td>${escapeHTML(s.phone)}</td>
                            <td>
                                <button
                                    class="btn btn-danger"
                                    data-delete-student="${s.id}">
                                    Hapus
                                </button>
                            </td>
                        </tr>
                    `).join("") || `
                        <tr>
                            <td colspan="5" class="empty">
                                Belum ada data siswa.
                            </td>
                        </tr>
                    `}
                </tbody>
            </table>
        </div>
    `;
}

// =====================================
// DATA GURU
// =====================================

function renderTeachers(root, data) {

    root.innerHTML = `
        <div class="panel">
            <h2>Tambah Data Guru</h2>

            <form id="teacherForm" class="inline-form">

                <div>
                    <label>NIP</label>
                    <input name="nip" required>
                </div>

                <div>
                    <label>Nama Guru</label>
                    <input name="name" required>
                </div>

                <div>
                    <label>Mata Pelajaran</label>
                    <input name="subject" required>
                </div>

                <div class="field-full">
                    <button class="btn btn-primary">
                        Simpan Guru
                    </button>
                </div>

            </form>
        </div>

        <div class="panel">
            <h2>Daftar Guru</h2>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>NIP</th>
                            <th>Nama Guru</th>
                            <th>Mata Pelajaran</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${data.teachers.map(t => `
                            <tr>
                                <td>${escapeHTML(t.nip)}</td>
                                <td>${escapeHTML(t.name)}</td>
                                <td>${escapeHTML(t.subject)}</td>
                                <td>
                                    <button
                                        class="btn btn-danger"
                                        data-delete-teacher="${t.id}">
                                        Hapus
                                    </button>
                                </td>
                            </tr>
                        `).join("") || `
                            <tr>
                                <td colspan="4" class="empty">
                                    Belum ada data guru.
                                </td>
                            </tr>
                        `}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("teacherForm")
        .addEventListener("submit", function(e) {

            e.preventDefault();

            const f = new FormData(e.target);
            const d = getData();

            const nip = f.get("nip").trim();

            if (d.teachers.some(t => t.nip === nip)) {
                alert("NIP sudah digunakan.");
                return;
            }

            d.teachers.push({
                id: Date.now(),
                nip: nip,
                name: f.get("name").trim(),
                subject: f.get("subject").trim()
            });

            saveData(d);
            render("teachers");
        });

    root.querySelectorAll("[data-delete-teacher]")
        .forEach(btn => {

            btn.addEventListener("click", function() {

                if (!confirm("Hapus data guru ini?")) return;

                const d = getData();

                d.teachers = d.teachers.filter(
                    t => t.id !== Number(btn.dataset.deleteTeacher)
                );

                saveData(d);
                render("teachers");
            });
        });
}

// =====================================
// DATA KELAS
// =====================================

function renderClasses(root, data) {

    root.innerHTML = `
        <div class="panel">
            <h2>Tambah Kelas</h2>

            <form id="classForm" class="toolbar">
                <input
                    name="className"
                    placeholder="Contoh: X RPL"
                    required
                >

                <button class="btn btn-primary">
                    Tambah Kelas
                </button>
            </form>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Nama Kelas</th>
                            <th>Jumlah Siswa</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${data.classes.map((c, i) => `
                            <tr>
                                <td>${escapeHTML(c)}</td>
                                <td>
                                    ${data.students.filter(
                                        s => s.className === c
                                    ).length}
                                </td>
                                <td>
                                    <button
                                        class="btn btn-danger"
                                        data-delete-class="${i}">
                                        Hapus
                                    </button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("classForm")
        .addEventListener("submit", function(e) {

            e.preventDefault();

            const f = new FormData(e.target);
            const d = getData();
            const c = f.get("className").trim();

            if (d.classes.includes(c)) {
                alert("Kelas sudah ada.");
                return;
            }

            d.classes.push(c);

            saveData(d);
            render("classes");
        });

    root.querySelectorAll("[data-delete-class]")
        .forEach(btn => {

            btn.addEventListener("click", function() {

                const d = getData();
                const c = d.classes[Number(btn.dataset.deleteClass)];

                if (d.students.some(s => s.className === c)) {
                    alert("Kelas masih digunakan oleh siswa.");
                    return;
                }

                if (!confirm("Hapus kelas ini?")) return;

                d.classes = d.classes.filter(x => x !== c);

                saveData(d);
                render("classes");
            });
        });
}

// =====================================
// REKAP ABSENSI
// =====================================

function renderAttendance(root, data) {

    root.innerHTML = `
        <div class="panel">

            <h2>Rekap Absensi Siswa</h2>

            <div class="table-wrap">
                <table>

                    <thead>
                        <tr>
                            <th>Tanggal</th>
                            <th>NIS</th>
                            <th>Nama</th>
                            <th>Kelas</th>
                            <th>Status</th>
                            <th>Keterangan</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${data.attendance
                            .slice()
                            .sort((a, b) =>
                                b.date.localeCompare(a.date)
                            )
                            .map(a => {

                                const s = data.students.find(
                                    x => x.nis === a.nis
                                ) || {};

                                return `
                                    <tr>
                                        <td>${displayDate(a.date)}</td>
                                        <td>${escapeHTML(a.nis)}</td>
                                        <td>${escapeHTML(s.name || "-")}</td>
                                        <td>${escapeHTML(s.className || "-")}</td>
                                        <td>
                                            <span class="status ${a.status}">
                                                ${escapeHTML(a.status)}
                                            </span>
                                        </td>
                                        <td>${escapeHTML(a.note || "-")}</td>
                                    </tr>
                                `;
                            }).join("") || `
                                <tr>
                                    <td colspan="6" class="empty">
                                        Belum ada catatan absensi.
                                    </td>
                                </tr>
                            `}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}

// =====================================
// INPUT ABSENSI GURU
// =====================================

function renderAttendanceForm(root, data) {

    root.innerHTML = `
        <div class="notice">
            Pilih siswa, tanggal, dan status kehadiran.
            Satu siswa hanya dapat memiliki satu catatan per tanggal.
        </div>

        <div class="panel">

            <h2>Input Absensi Siswa</h2>

            <form id="attendanceForm" class="inline-form">

                <div class="field-full">
                    <label>Nama Siswa</label>

                    <select name="nis" required>
                        ${data.students.map(s => `
                            <option value="${escapeHTML(s.nis)}">
                                ${escapeHTML(s.nis)} -
                                ${escapeHTML(s.name)}
                                (${escapeHTML(s.className)})
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div>
                    <label>Tanggal</label>
                    <input
                        type="date"
                        name="date"
                        value="${today()}"
                        required
                    >
                </div>

                <div>
                    <label>Status Kehadiran</label>

                    <select name="status">
                        <option>Hadir</option>
                        <option>Izin</option>
                        <option>Sakit</option>
                        <option>Alpa</option>
                    </select>
                </div>

                <div class="field-full">
                    <label>Keterangan</label>
                    <input
                        name="note"
                        placeholder="Keterangan tambahan (opsional)"
                    >
                </div>

                <div class="field-full">
                    <button class="btn btn-primary">
                        Simpan Absensi
                    </button>
                </div>

            </form>
        </div>
    `;

    const form = document.getElementById("attendanceForm");

    form.addEventListener("submit", function(e) {

        e.preventDefault();

        const f = new FormData(e.target);
        const d = getData();

        const nis = f.get("nis");
        const date = f.get("date");

        const old = d.attendance.find(
            a => a.nis === nis && a.date === date
        );

        if (old) {
            old.status = f.get("status");
            old.note = f.get("note").trim();
        } else {
            d.attendance.push({
                id: Date.now(),
                nis: nis,
                date: date,
                status: f.get("status"),
                note: f.get("note").trim()
            });
        }

        saveData(d);

        alert("Absensi berhasil disimpan.");

        render("inputAbsensi");
    });
}

// =====================================
// RIWAYAT ABSENSI SISWA
// =====================================

function renderMyAttendance(root, data, user) {

    const rows = data.attendance
        .filter(a => a.nis === user.nis)
        .sort((a, b) => b.date.localeCompare(a.date));

    root.innerHTML = `
        <div class="panel">

            <h2>Riwayat Kehadiran Saya</h2>

            <div class="table-wrap">
                <table>

                    <thead>
                        <tr>
                            <th>Tanggal</th>
                            <th>Status</th>
                            <th>Keterangan</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${rows.map(a => `
                            <tr>
                                <td>${displayDate(a.date)}</td>

                                <td>
                                    <span class="status ${a.status}">
                                        ${escapeHTML(a.status)}
                                    </span>
                                </td>

                                <td>${escapeHTML(a.note || "-")}</td>
                            </tr>
                        `).join("") || `
                            <tr>
                                <td colspan="3" class="empty">
                                    Belum ada riwayat absensi.
                                </td>
                            </tr>
                        `}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}
