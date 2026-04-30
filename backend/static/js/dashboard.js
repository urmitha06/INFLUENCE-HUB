// Dashboard JavaScript
const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user) {
    window.location.href = "/login-page";
}
let latestLiveAccounts = [];
let socialAccounts = [];

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', async function () {
    loadUserData();
    setupNavigation();
    loadDashboardRevenue();
    initDashboardRevenueChart(7);
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (currentUser) {
        const nameEl = document.getElementById("dropdownUserName");
        if (nameEl) {
            nameEl.textContent = currentUser.name || currentUser.email;
        }

        // Load social data once normally
        await fetchLiveSocialAccounts();
    }
    setProfileInitials();
    generateCreativeBoard();
    document.getElementById("revenueRange")
        ?.addEventListener("change", function () {
            const days = Number(this.value);
            initDashboardRevenueChart(days);
        });
    setupProfileDropdown();
    generateDashboardData();
    const savedSection = localStorage.getItem('activeSection');
    if (savedSection) {
        document.querySelector(`[data-section="${savedSection}"]`)?.click();
    }
    
});

function updateFollowersFromAccounts(accounts) {
    const totalFollowersEl = document.getElementById("totalFollowers");
    if (!totalFollowersEl) return;
    const total = (accounts || []).reduce((sum, acc) => {
        return sum + (parseInt(acc.followers) || 0);
    }, 0);
    totalFollowersEl.textContent = formatFollowers(total);

}

function updateSocialAccountsState(accounts) {
    socialAccounts = (accounts || []).map(acc => ({
        platform: acc.platform,
        icon:
            acc.platform === "Instagram" ? "fab fa-instagram" :
            acc.platform === "YouTube" ? "fab fa-youtube" :
            acc.platform === "TikTok" ? "fab fa-tiktok" :
            acc.platform === "Twitter" ? "fab fa-twitter" :
            acc.platform === "Facebook" ? "fab fa-facebook" :
            "fas fa-share-alt",
        color:
            acc.platform === "Instagram" ? "pink" :
            acc.platform === "YouTube" ? "red" :
            acc.platform === "TikTok" ? "black" :
            "blue",

        followers: formatFollowers(acc.followers),
        growth: `${Number(acc.growth || 0) >= 0 ? '+' : ''}${formatFollowers(Math.abs(Number(acc.growth || 0)))}`,
        posts: String(acc.posts || 0),
        engagement: `${acc.engagementRate || 0}%`,
        connected: true
    }));
}
async function fetchLiveSocialAccounts() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return [];

    try {
        const url = currentUser.email === "demo@influencehub.com"
            ? `http://localhost:5000/api/social?email=${encodeURIComponent(currentUser.email)}`
            : `http://localhost:5000/api/social/user?email=${encodeURIComponent(currentUser.email)}`;

        const res = await fetch(url);
        const data = await res.json();

        if (data.status !== "success" || !Array.isArray(data.accounts)) {
            latestLiveAccounts = [];
            socialAccounts = [];
            updateFollowersFromAccounts([]);
            return [];
        }

        latestLiveAccounts = data.accounts;
        updateFollowersFromAccounts(latestLiveAccounts);
        updateSocialAccountsState(latestLiveAccounts);

        return latestLiveAccounts;
    } catch (err) {
        console.error("Failed to fetch live social accounts:", err);
        return [];
    }
}
async function loadTotalFollowers() {
    await fetchLiveSocialAccounts();
}
async function loadUserSocialAccounts(container) {
    await fetchLiveSocialAccounts();
    loadSocialMediaContent(container);
}
async function loadDashboardRevenue() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    try {
        const [pkgRes, revRes] = await Promise.all([
            fetch(`http://localhost:5000/api/packages?email=${currentUser.email}`),
            fetch(`http://localhost:5000/api/revenue?email=${currentUser.email}`)
        ]);

        const packages = await pkgRes.json();
        const revenues = await revRes.json();

        calculateDashboardRevenue(packages, revenues);
        calculateDashboardCampaigns(packages);
    } catch (err) {
        console.error("Dashboard revenue error:", err);
    }
}

function renderDashboardChart(data) {
    const container = document.getElementById("revenueChart");
    if (!container) return;

    container.innerHTML = "";

    const values = Object.values(data);
    const maxValue = Math.max(...values, 1);

    Object.entries(data).forEach(([label, value]) => {
        const height = (value / maxValue) * 150;

        const bar = document.createElement("div");
        bar.className = "flex flex-col items-center group relative";

        bar.innerHTML = `
            <div class="relative flex items-end justify-center" style="height:160px; width:32px;">
                
                <!-- Tooltip -->
                <div class="dashboard-tooltip absolute left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 pointer-events-none transition"
                     style="bottom:${height + 8}px; white-space:nowrap;">
                    ₹${Number(value).toLocaleString("en-IN")}
                </div>

                <!-- Bar -->
                <div class="dashboard-bar w-6 bg-purple-600 rounded-t transition-all duration-300"
                     style="height:${height}px"></div>
            </div>

            <span class="text-xs mt-2 text-gray-500">${label}</span>
        `;

        const tooltip = bar.querySelector(".dashboard-tooltip");
        const barEl = bar.querySelector(".dashboard-bar");

        bar.addEventListener("mouseenter", () => {
            tooltip.style.opacity = "1";
            barEl.style.filter = "brightness(1.2)";
        });

        bar.addEventListener("mouseleave", () => {
            tooltip.style.opacity = "0";
            barEl.style.filter = "brightness(1)";
        });

        container.appendChild(bar);
    });
}

function calculateDashboardRevenue(packages, revenues = []) {
    const totalEl = document.getElementById("totalEarnings");

    let prReceived = 0;
    let otherRevenueReceived = 0;

    packages.forEach(pkg => {
        if (pkg.status?.toLowerCase() === "completed") {
            prReceived += Number(pkg.totalValue) || 0;
        }
    });

    revenues.forEach(r => {
        if (r.status?.toLowerCase() === "completed") {
            otherRevenueReceived += Number(r.amount) || 0;
        }
    });

    const totalEarnings = prReceived + otherRevenueReceived;

    if (totalEl) {
        totalEl.textContent = "₹" + totalEarnings.toLocaleString("en-IN");
    }
}
function calculateDashboardCampaigns(packages) {
    const campaignEl = document.getElementById("activeCampaigns");
    const endingEl = document.getElementById("endingThisWeekText");

    if (!campaignEl) return;

    const now = new Date();

    const activePackages = packages.filter(pkg =>
        pkg.status?.toLowerCase() === "active"
    );

    campaignEl.textContent = activePackages.length;

    const startOfWeek = new Date(now);
    const day = now.getDay();

    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const endingThisWeek = activePackages.filter(pkg => {
        if (!pkg.endDate) return false;

        const endDate = new Date(pkg.endDate);
        return endDate >= startOfWeek && endDate <= endOfWeek;
    });

    if (!endingEl) return;

    if (endingThisWeek.length === 0) {
        endingEl.textContent = "No campaigns ending this week";
        return;
    }

    const names = endingThisWeek.map(pkg => pkg.title || pkg.brandName || "Campaign");

    endingEl.textContent =
        `${endingThisWeek.length} ending this week: ${names.join(", ")}`;
}

// ================= NAVIGATION =================

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sectionTitle = document.getElementById('sectionTitle');

    const sectionMap = {
        'dashboard': { id: 'dashboardSection', title: 'Dashboard' },
        'social-media': { id: 'socialMediaSection', title: 'Social Media' },
        'pr-packages': { id: 'prPackagesSection', title: 'PR Packages' },
        'revenue': { id: 'revenueSection', title: 'Other Revenue' },
        'analytics': { id: 'analyticsSection', title: 'Analytics' },
        'settings': { id: 'settingsSection', title: 'Settings' }
    };

    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            if (!this.classList.contains('nav-item')) return;
            e.preventDefault();

            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            const key = this.dataset.section;
            const config = sectionMap[key];

            localStorage.setItem('activeSection', key);

            if (!config) return;

            sectionTitle.textContent = config.title;

            document.querySelectorAll('.section-content').forEach(sec => {
                sec.classList.add('hidden');
            });

            const targetSection = document.getElementById(config.id);
            if (targetSection) {
                targetSection.classList.remove('hidden');
            }

            if (key !== 'dashboard') {
                loadSectionContent(key);
            }
        });
    });
}

function setProfileInitials() {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) return;

    const name = user.name || user.fullName || "";
    const initialsEl = document.getElementById("profileInitials");

    if (!initialsEl) return;

    const words = name.trim().split(" ").filter(w => w.length > 0);

    let initials = "";

    if (words.length === 1) {
        initials = words[0][0];
    } else if (words.length >= 2) {
        initials = words[0][0] + words[1][0];
    }

    initialsEl.textContent = initials.toUpperCase();
}

// ================= PROFILE DROPDOWN =================

function setupProfileDropdown() {
    const dropdownBtn = document.querySelector('#profileDropdown button');
    const dropdownMenu = document.querySelector('.profile-menu');

    dropdownBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        dropdownMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', function () {
        dropdownMenu.classList.add('hidden');
    });

    dropdownMenu.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("currentUser");
        window.location.href = "/";
    });
}   
}

async function initDashboardRevenueChart(range = 7) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
        const [revRes, pkgRes] = await Promise.all([
            fetch(`http://localhost:5000/api/revenue?email=${currentUser.email}`),
            fetch(`http://localhost:5000/api/packages?email=${currentUser.email}`)
        ]);

        const revenues = await revRes.json();
        const packages = await pkgRes.json();

        const today = new Date();
        const startDate = new Date();
        startDate.setDate(today.getDate() - range);

        let totals = {};

        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        if (range === 7) {
            days.forEach(day => totals[day] = 0);
        } else if (range === 30) {
            totals = { "W1": 0, "W2": 0, "W3": 0, "W4": 0, "W5": 0 };
        } else if (range === 90) {
            months.forEach(m => totals[m] = 0);
        }

        revenues.forEach(r => {
            if (!r.startDate) return;

            const d = new Date(r.startDate);
            if (d < startDate || d > today) return;

            let key;

            if (range === 7) {
               let dayIndex = d.getDay();
               dayIndex = (dayIndex + 6) % 7;  // shift to Monday-first
               key = days[dayIndex];
            } else if (range === 30) {
                const diffDays = Math.floor((today - d) / (1000 * 60 * 60 * 24));
                const weekIndex = Math.floor(diffDays / 7) + 1;
                key = `W${weekIndex}`;
            } else {
                key = months[d.getMonth()];
            }

            if (totals[key] !== undefined) {
                totals[key] += Number(r.amount) || 0;
            }
        });

        packages.forEach(p => {
            if (p.status?.toLowerCase() !== "completed") return;
            if (!p.endDate) return;

            const d = new Date(p.endDate);
            if (d < startDate || d > today) return;

            let key;

            if (range === 7) {
                let dayIndex = d.getDay();
               dayIndex = (dayIndex + 6) % 7;  // shift to Monday-first
               key = days[dayIndex];
            } else if (range === 30) {
                const diffDays = Math.floor((today - d) / (1000 * 60 * 60 * 24));
                const weekIndex = Math.floor(diffDays / 7) + 1;
                key = `W${weekIndex}`;
            } else {
                key = months[d.getMonth()];
            }

            if (totals[key] !== undefined) {
                totals[key] += Number(p.totalValue) || 0;
            }
        });

        renderDashboardChart(totals);

    } catch (err) {
        console.error("Dashboard chart error:", err);
    }
}

async function loadUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
        const response = await fetch(`http://localhost:5000/api/user-profile?email=${currentUser.email}`);
        const user = await response.json();
        document.getElementById('userName').textContent = user.name;
    } catch (error) {
        console.error("Failed to fetch user data:", error);
    }
}

// ================= DASHBOARD DATA =================

function generateDashboardData() {
    generatePlatformDistribution();
    generateCreativeBoard();
    generateCalendar();
}

async function loadRevenueChart() {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) return;

        const res = await fetch(`http://localhost:5000/api/packages?email=${currentUser.email}`);
        const data = await res.json();
        currentPackages = data || [];
    } catch (err) {
        console.error("Failed to load packages:", err);
    }
}

async function generatePlatformDistribution() {
    const container = document.getElementById("platformDistribution");
    if (!container) return;

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    try {
        const [pkgRes, revRes] = await Promise.all([
            fetch(`http://localhost:5000/api/packages?email=${currentUser.email}`),
            fetch(`http://localhost:5000/api/revenue?email=${currentUser.email}`)
        ]);

        const packages = await pkgRes.json();
        const revenues = await revRes.json();

        const platformTotals = {};

        // 1) PR Packages -> only completed = revenue received
        packages.forEach(pkg => {
            if ((pkg.status || "").toLowerCase() !== "completed") return;

            const platform = (pkg.platform || "Other").trim();
            const value = parseFloat(pkg.totalValue) || 0;

            if (!platformTotals[platform]) {
                platformTotals[platform] = 0;
            }

            platformTotals[platform] += value;
        });

        // 2) Other Revenue -> only completed = revenue received
        revenues.forEach(item => {
            if ((item.status || "").toLowerCase() !== "completed") return;

            const platform = (item.platform || "Other").trim();
            const amount = parseFloat(item.amount) || 0;

            if (!platformTotals[platform]) {
                platformTotals[platform] = 0;
            }

            platformTotals[platform] += amount;
        });

        const totalReceived = Object.values(platformTotals).reduce((sum, value) => sum + value, 0);

        container.innerHTML = "";

        if (totalReceived === 0) {
            container.innerHTML = `
                <p class="text-sm text-gray-400">No received revenue data available</p>
            `;
            return;
        }

        const colorMap = {
            Instagram: "from-pink-500 to-rose-500",
            YouTube: "from-red-500 to-orange-500",
            TikTok: "from-gray-800 to-gray-900",
            Twitter: "from-blue-400 to-blue-600",
            Facebook: "from-blue-600 to-cyan-600",
            Other: "from-green-500 to-emerald-600"
        };

        const platformDisplayMap = {
    instagram: { name: "Instagram", icon: "fab fa-instagram", color: "from-pink-500 to-rose-500" },
    youtube: { name: "YouTube", icon: "fab fa-youtube", color: "from-red-500 to-orange-500" },
    tiktok: { name: "TikTok", icon: "fab fa-tiktok", color: "from-gray-800 to-gray-900" },
    twitter: { name: "Twitter", icon: "fab fa-twitter", color: "from-blue-400 to-blue-600" },
    facebook: { name: "Facebook", icon: "fab fa-facebook", color: "from-blue-600 to-cyan-600" },
    other: { name: "Other", icon: "fas fa-coins", color: "from-green-500 to-emerald-600" }
};

        const sortedPlatforms = Object.entries(platformTotals)
            .sort((a, b) => b[1] - a[1]);

       sortedPlatforms.forEach(([platform, amount]) => {

    const key = platform.toLowerCase();
    const config = platformDisplayMap[key] || platformDisplayMap["other"];

    const percentage = ((amount / totalReceived) * 100).toFixed(1);

    const item = document.createElement("div");
    item.className = "flex items-center justify-between";

    item.innerHTML = `
        <div class="flex items-center">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-r ${config.color} flex items-center justify-center mr-3">
                <i class="${config.icon} text-white text-sm"></i>
            </div>

            <div>
                <span class="text-gray-800 font-medium">${config.name}</span>
                <p class="text-xs text-gray-500">₹${amount.toLocaleString("en-IN")}</p>
            </div>
        </div>

        <div class="flex items-center">
            <div class="w-32 bg-gray-200 rounded-full h-2 mr-3 overflow-hidden">
                <div class="bg-gradient-to-r ${config.color} h-2 rounded-full" style="width: ${percentage}%"></div>
            </div>
            <span class="font-medium w-14 text-right">${percentage}%</span>
        </div>
    `;

    container.appendChild(item);
});

    } catch (err) {
        console.error("Platform distribution error:", err);
        container.innerHTML = `
            <p class="text-sm text-red-400">Failed to load platform revenue</p>
        `;
    }
}

// ================= CONTENT MODAL =================

document.getElementById("addContentBtn").onclick = function () {
    const modal = document.getElementById("contentModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
};
function openContentModal() {
    const modal = document.getElementById("contentModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeContentModal() {
    const modal = document.getElementById("contentModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

// ================= CREATIVE BOARD =================

function getCurrentUserEmail() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    return currentUser?.email || null;
}

function getCreativeBoardKey() {
    const email = getCurrentUserEmail();
    return email ? `creativeBoardItems_${email}` : "creativeBoardItems_guest";
}

function getCalendarEventsKey() {
    const email = getCurrentUserEmail();
    return email ? `calendarEvents_${email}` : "calendarEvents_guest";
}

/* KEEP CALENDAR */
function getCalendarEvents() {
    return JSON.parse(localStorage.getItem(getCalendarEventsKey())) || {};
}

function setCalendarEvents(eventsObj) {
    localStorage.setItem(getCalendarEventsKey(), JSON.stringify(eventsObj));
}

/* CHANGE CREATIVE BOARD */
function getCreativeBoardItems() {
    return JSON.parse(localStorage.getItem(getCreativeBoardKey())) || [];
}

function setCreativeBoardItems(items) {
    localStorage.setItem(getCreativeBoardKey(), JSON.stringify(items));
}

function getPlatformIcon(platform) {
    const icons = {
        Instagram: "instagram",
        YouTube: "youtube",
        TikTok: "tiktok",
        Twitter: "twitter",
        Facebook: "facebook",
        LinkedIn: "linkedin"
    };
    return icons[platform] || "pen";
}

function formatContentDate(dateString) {
    if (!dateString) return "";

    const today = new Date();
    const contentDate = new Date(dateString);

    today.setHours(0, 0, 0, 0);
    contentDate.setHours(0, 0, 0, 0);

    const diff = (contentDate - today) / (1000 * 60 * 60 * 24);

    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    if (diff <= 7 && diff > 1) return "This week";
    if (diff <= 14 && diff > 7) return "Next week";

    return contentDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function generateCreativeBoard() {
    const board = document.getElementById("creativeBoard");
    if (!board) return;

    const items = getCreativeBoardItems();
    board.innerHTML = "";

    const statusColors = {
        Scheduled: "bg-blue-100 text-blue-800",
        Editing: "bg-yellow-100 text-yellow-800",
        Draft: "bg-gray-100 text-gray-800",
        Published: "bg-green-100 text-green-800",
        "On Hold": "bg-red-100 text-red-800"
    };

    if (items.length === 0) {
        board.innerHTML = `<p class="text-gray-400 text-sm">No content added yet</p>`;
        return;
    }

    items.forEach((item) => {
        const displayDate = formatContentDate(item.date);
        const iconClass = getPlatformIcon(item.platform);

        const div = document.createElement("div");
        div.className = "flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50";

        div.innerHTML = `
            <div class="flex items-center">
                <div class="w-10 h-10 rounded-lg bg-gradient-to-r from-purple-100 to-blue-100 flex items-center justify-center mr-4">
                    <i class="fab fa-${iconClass} text-purple-600"></i>
                </div>
                <div>
                    <h4 class="font-medium">${item.title}</h4>
                    <p class="text-sm text-gray-500">${displayDate}</p>
                    <p class="text-xs text-gray-400">${item.platform}</p>
                </div>
            </div>

            <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-full text-xs font-medium ${statusColors[item.status] || "bg-gray-100 text-gray-800"}">
                    ${item.status}
                </span>
                <button type="button" onclick="editContent(${item.id})" class="text-blue-600 hover:text-blue-800">
                    <i class="fas fa-edit"></i>
                </button>
                <button type="button" onclick="deleteContent(${item.id})" class="text-red-600 hover:text-red-800">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        board.appendChild(div);
    });
}

function saveContent() {
    const title = document.getElementById("contentTitle").value.trim();
    const descriptionElem = document.getElementById("contentDescription");
    const description = descriptionElem ? descriptionElem.value.trim() : "";
    const platform = document.getElementById("contentPlatform").value;
    const status = document.getElementById("contentStatus").value;
    const date = document.getElementById("contentDate").value;
    const editIdElem = document.getElementById("editContentId");
    const editId = editIdElem ? editIdElem.value : "";

    if (!title || !date) {
        alert("Please fill all required fields");
        return;
    }

    let items = getCreativeBoardItems();

    if (editId) {
        items = items.map(item =>
            item.id == editId
                ? {
                    ...item,
                    title,
                    description,
                    platform,
                    status,
                    date
                  }
                : item
        );
    } else {
        items.push({
            id: Date.now(),
            title,
            description,
            platform,
            status,
            date
        });
    }

    setCreativeBoardItems(items);
    generateCreativeBoard();
    closeContentModal();
    clearContentForm();
}

function editContent(id) {
    const items = getCreativeBoardItems();
    const item = items.find(i => i.id === id);
    if (!item) return;

    document.getElementById("contentTitle").value = item.title || "";
    if (document.getElementById("contentDescription")) {
        document.getElementById("contentDescription").value = item.description || "";
    }
    document.getElementById("contentPlatform").value = item.platform || "Instagram";
    document.getElementById("contentStatus").value = item.status || "Draft";
    document.getElementById("contentDate").value = item.date || "";

    const editIdElem = document.getElementById("editContentId");
    if (editIdElem) {
        editIdElem.value = item.id;
    }

    openContentModal();
}

function deleteContent(id) {
    let items = getCreativeBoardItems();
    items = items.filter(i => Number(i.id) !== Number(id));
    setCreativeBoardItems(items);
    generateCreativeBoard();
}

function clearContentForm() {
    document.getElementById("contentTitle").value = "";
    if (document.getElementById("contentDescription")) {
        document.getElementById("contentDescription").value = "";
    }
    document.getElementById("contentPlatform").value = "Instagram";
    document.getElementById("contentStatus").value = "Draft";
    document.getElementById("contentDate").value = "";

    const editIdElem = document.getElementById("editContentId");
    if (editIdElem) {
        editIdElem.value = "";
    }
}
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("addContentBtn")?.addEventListener("click", openContentModal);
    document.getElementById("saveContentBtn")?.addEventListener("click", saveContent);
    document.getElementById("cancelContentModalBtn")?.addEventListener("click", closeContentModal);

    generateCreativeBoard();
});

generateCreativeBoard();

// ================= CALENDAR =================

let currentDate = new Date();
let events = getCalendarEvents();
let selectedDay = null;

function generateCalendar() {
    events = getCalendarEvents();

    const calendar = document.getElementById("calendarView");
    const monthYear = document.getElementById("monthYear");

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const today = new Date();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    monthYear.innerText = `${monthNames[month]} ${year}`;

    let html = `
    <div class="grid grid-cols-7 text-center font-medium text-gray-500 mb-2">
        <div>Sun</div><div>Mon</div><div>Tue</div>
        <div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
    </div>
    `;

    html += `<div class="grid grid-cols-7 gap-2">`;

    for (let i = 0; i < firstDay; i++) {
        html += `<div></div>`;
    }

    for (let day = 1; day <= lastDate; day++) {
        const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

        const dateKey = `${year}-${month + 1}-${day}`;
        const hasEvent = events[dateKey];

        html += `
        <div onclick="addEvent(${day})"
        class="h-10 rounded-lg flex items-center justify-center relative cursor-pointer
        ${isToday ? "bg-purple-600 text-white" : "hover:bg-gray-100"}">

            ${day}
            ${hasEvent ? `<div class="w-2 h-2 bg-purple-600 rounded-full absolute bottom-1"></div>` : ''}
        </div>`;
    }

    html += `</div>`;

    calendar.innerHTML = html;
    showMonthEvents();
}

function showMonthEvents() {
    events = getCalendarEvents();

    const container = document.getElementById("monthEvents");
    if (!container) return;

    container.innerHTML = "<h3 class='font-semibold mb-2'>Events</h3>";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;

    let found = false;

    for (let date in events) {
        const [y, m, d] = date.split("-").map(Number);

        if (y === year && m === month) {
            found = true;

            events[date].forEach(event => {
                container.innerHTML += `
                    <div class="flex justify-between py-1">
                        <span>🟣 ${d} - ${event.title}</span>
                        <span class="text-purple-600">${event.time}</span>
                    </div>
                `;
            });
        }
    }

    if (!found) {
        container.innerHTML += `<div class="text-gray-400">No events this month</div>`;
    }
}

function addEvent(day) {
    selectedDay = day;

    const modal = document.getElementById("eventModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}
function closeModal() {
    const modal = document.getElementById("eventModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function saveEvent() {
    const title = document.getElementById("eventTitle").value.trim();
    const hour = document.getElementById("eventHour").value;
    const minute = document.getElementById("eventMinute").value;
    const period = document.getElementById("eventPeriod").value;

    if (!title || !hour || !minute) {
        alert("Please fill all fields");
        return;
    }

    const time = `${hour}:${minute} ${period}`;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;

    const dateKey = `${year}-${month}-${selectedDay}`;

    events = getCalendarEvents();

    if (!events[dateKey]) {
        events[dateKey] = [];
    }

    events[dateKey].push({
        title: title,
        time: time
    });

    setCalendarEvents(events);

    closeModal();

    document.getElementById("eventTitle").value = "";
    document.getElementById("eventHour").value = "";
    document.getElementById("eventMinute").value = "";
    document.getElementById("eventPeriod").value = "AM";

    generateCalendar();
    showMonthEvents();
}

function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    generateCalendar();
}

function prevMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    generateCalendar();
}

generateCalendar();

// ================= SOCIAL MEDIA =================

function loadSocialMediaContent(container) {
    container.innerHTML = `
        <div class="mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Social Media Accounts</h2>
            <p class="text-gray-600">Connect and manage your platforms</p>
        </div>

        <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100 mb-6">
            <h3 class="text-lg font-semibold mb-4">Add Platform</h3>

            <form id="platformForm" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select id="platformName" class="border p-2 rounded-lg" required>
                    <option value="">Select Platform</option>
                    <option value="Instagram">Instagram</option>
                    <option value="YouTube">YouTube</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Twitter">Twitter</option>
                    <option value="Facebook">Facebook</option>
                </select>

                <input 
                    type="text" 
                    id="apiKey" 
                    placeholder="Enter Your API Key"
                    class="border p-2 rounded-lg"
                    required
                />

                <input 
                    type="text" 
                    id="platformIdentifier" 
                    placeholder="@channelname or channel ID"
                    class="border p-2 rounded-lg"
                    required
                />

                <button 
                    type="submit"
                    class="bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700"
                >
                    Connect
                </button>
            </form>
            <p id="formMessage" class="text-sm mt-2"></p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="accountsContainer">
            ${socialAccounts.map(acc => generateSocialAccountCard(
                acc.platform,
                acc.icon,
                acc.color,
                acc.followers,
                acc.growth,
                true,
                acc.posts,
                acc.engagement
            )).join('')}
        </div>
    `;

    attachFormHandler(container);
}

function attachFormHandler(container) {
    const form = container.querySelector("#platformForm");
    const message = container.querySelector("#formMessage");

    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const currentUser = JSON.parse(localStorage.getItem("currentUser"));

        const platform = container.querySelector("#platformName").value;
        const apiKey = container.querySelector("#apiKey")?.value.trim();
        const identifier = container.querySelector("#platformIdentifier").value.trim();

        if (!platform || !apiKey || !identifier) {
            message.textContent = "Fill all fields";
            message.className = "text-red-500";
            return;
        }

        message.textContent = "Connecting...";
        message.className = "text-blue-500";

        try {
            const response = await fetch("http://localhost:5000/api/social/connect", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userEmail: currentUser.email,
                    platform: platform,
                    apiKey: apiKey,
                    identifier: identifier
                })
            });

            const data = await response.json();

            if (data.status !== "success") {
                message.textContent = data.message || "Failed";
                message.className = "text-red-500";
                return;
            }

            message.textContent = "Connected successfully!";
message.className = "text-green-500";

form.reset();

await fetchLiveSocialAccounts();
loadSocialMediaContent(container);

        } catch (err) {
            console.error(err);
            message.textContent = "Server error";
            message.className = "text-red-500";
        }
    });
}

function generateSocialAccountCard(
    platform, icon, color, followers, growth, connected,
    posts = null, engagement = null
) {
    const colorClasses = {
        'pink': 'from-pink-500 to-rose-500',
        'red': 'from-red-500 to-orange-500',
        'blue': 'from-blue-500 to-cyan-500',
        'black': 'from-gray-800 to-gray-900'
    };

    return `
        <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div class="flex justify-between items-start mb-4">
                <div class="w-12 h-12 rounded-xl bg-gradient-to-r ${colorClasses[color]} flex items-center justify-center">
                    <i class="${icon} text-white text-xl"></i>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-medium ${connected ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                    ${connected ? 'Connected' : 'Connect'}
                </span>
            </div>

            <h4 class="text-lg font-bold text-gray-800 mb-3">${platform}</h4>

            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-2xl font-bold">${followers}</p>
                    <p class="text-sm text-gray-500">Followers</p>
                </div>
                <div class="text-right">
                    <p class="text-green-600 font-medium">${growth}</p>
                    <p class="text-sm text-gray-500">This month</p>
                </div>

                ${posts ? `
                <div>
                    <p class="text-lg font-semibold">${posts}</p>
                    <p class="text-sm text-gray-500">Posts</p>
                </div>` : ''}

                ${engagement ? `
                <div class="text-right">
                    <p class="text-lg font-semibold">${engagement}</p>
                    <p class="text-sm text-gray-500">Engagement</p>
                </div>` : ''}
            </div>
        </div>
    `;
}

function formatFollowers(value) {
    value = Number(value || 0);
    if (value >= 1000000) return (value / 1000000).toFixed(1).replace(".0", "") + "M";
    if (value >= 1000) return (value / 1000).toFixed(1).replace(".0", "") + "K";
    return String(value);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ================= SETTINGS =================

function loadSettingsContent(container) {
    container.innerHTML = `
        <div class="mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Settings</h2>
            <p class="text-gray-600">Manage your account preferences</p>
        </div>
        
        <div class="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
            <h3 class="text-lg font-semibold mb-4">Account Settings</h3>
            <p class="text-gray-600">Settings management features coming soon!</p>
        </div>
    `;
}

// ================= STYLES =================

const style = document.createElement('style');
style.textContent = `
    .nav-item {
        display: flex;
        align-items: center;
        padding: 12px 16px;
        border-radius: 12px;
        color: #cbd5e1;
        text-decoration: none;
        transition: all 0.3s ease;
    }
    
    .nav-item:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }
    
    .nav-item.active {
        background: rgba(255, 255, 255, 0.15);
        color: white;
        font-weight: 600;
    }
    
    .nav-item i {
        width: 24px;
        margin-right: 12px;
        text-align: center;
    }
    
    .profile-menu {
        animation: fadeIn 0.2s ease;
    }
    
    .status-filter {
        padding: 8px 16px;
        border-radius: 20px;
        background: #f3f4f6;
        color: #6b7280;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.3s ease;
        border: 2px solid transparent;
    }
    
    .status-filter:hover {
        background: #e5e7eb;
    }
    
    .status-filter.active {
        background: #8b5cf6;
        color: white;
        border-color: #7c3aed;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

// ================= SECTION LOADER =================

function loadSectionContent(key) {
    console.log("Switching to section:", key);

    if (key === 'pr-packages') {
        if (typeof initPRPackages === 'function') {
            initPRPackages();
        }
    }

    if (key === 'revenue') {
        if (typeof loadRevenueData === 'function') {
            loadRevenueData();
        }

        if (typeof generateRevenueChart === 'function') {
            generateRevenueChart();
        }
    }

    if (key === 'social-media') {
        const container = document.getElementById('socialMediaSection');
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));

        if (!currentUser || !container) return;

        if (currentUser.email === "demo@influencehub.com") {
            loadSocialMedia();
            startSocialMediaAutoRefresh();
        } else {
            loadUserSocialAccounts(container);
        }
    }

    if (key === 'analytics') {
        const container = document.getElementById('analyticsSection');
        if (container) loadAnalyticsContent(container);
    }

    if (key === 'settings') {
    initializeSettingsTabs(); // optional if you have tab logic
}
}