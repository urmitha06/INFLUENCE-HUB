// Dashboard JavaScript

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function () {
    // Load user data from localStorage
    loadUserData();

    // Setup navigation
    setupNavigation();

    loadDashboardRevenue();
    initDashboardRevenueChart(7);
    // Setup profile dropdown
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser) {

        const nameEl = document.getElementById("dropdownUserName");

        if (nameEl) {
            nameEl.textContent = currentUser.name || currentUser.email;
        }



    }
    setProfileInitials();
    
    generateCreativeBoard();
    


    document.getElementById("revenueRange")
?.addEventListener("change", function () {
    const days = Number(this.value);
    initDashboardRevenueChart(days);

});
    setupProfileDropdown();

    // Generate initial dashboard data
    generateDashboardData();


    const savedSection = localStorage.getItem('activeSection');

if (savedSection) {
    document.querySelector(`[data-section="${savedSection}"]`)?.click();
}

});

//====Revenue=====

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

        calculateDashboardRevenue(packages, revenues);   // ✅ pass both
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
        bar.className = "flex flex-col items-center";

        bar.innerHTML = `
            <div class="w-6 bg-purple-600 rounded-t"
                 style="height:${height}px"></div>

            <span class="text-xs mt-2 text-gray-500">${label}</span>
        `;

        container.appendChild(bar);
    });
}

function calculateDashboardRevenue(packages, revenues = []) {
    const totalEl = document.getElementById("totalEarnings");

    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    let totalReceivedThisMonth = 0;

    // ===== COMPLETED PR PACKAGES RECEIVED THIS MONTH =====
    packages.forEach(pkg => {
        if (pkg.status?.toLowerCase() !== "completed") return;
        if (!pkg.endDate) return;

        const completedDate = new Date(pkg.endDate);
        const value = parseFloat(pkg.totalValue) || 0;

        if (
            completedDate.getMonth() === thisMonth &&
            completedDate.getFullYear() === thisYear
        ) {
            totalReceivedThisMonth += value;
        }
    });

    // ===== COMPLETED OTHER REVENUE RECEIVED THIS MONTH =====
    revenues.forEach(r => {
        if (r.status?.toLowerCase() !== "completed") return;

        // Prefer endDate as received date, else fallback to startDate
        const receivedDateRaw = r.endDate || r.startDate;
        if (!receivedDateRaw) return;

        const receivedDate = new Date(receivedDateRaw);
        const amount = parseFloat(r.amount) || 0;

        if (
            receivedDate.getMonth() === thisMonth &&
            receivedDate.getFullYear() === thisYear
        ) {
            totalReceivedThisMonth += amount;
        }
    });

    if (totalEl) {
        totalEl.textContent = "₹" + totalReceivedThisMonth.toLocaleString("en-IN");
    }
}

function calculateDashboardCampaigns(packages) {

    const campaignEl = document.getElementById("activeCampaigns");
    const endingEl = document.getElementById("endingThisWeekText");

    if (!campaignEl) return;

    const now = new Date();

    // ===== ACTIVE COUNT =====
    const activePackages = packages.filter(pkg =>
        pkg.status?.toLowerCase() === "active"
    );

    campaignEl.textContent = activePackages.length;

    // ===== WEEK RANGE =====
    const startOfWeek = new Date(now);
    const day = now.getDay();

    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    // ===== ENDING THIS WEEK =====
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

    // Show campaign names
    const names = endingThisWeek.map(pkg => pkg.title || pkg.brandName || "Campaign");

    endingEl.textContent =
        `${endingThisWeek.length} ending this week: ${names.join(", ")}`;
}



// ===== NAVIGATION =====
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


// ===== PROFILE DROPDOWN =====
function setupProfileDropdown() {
    const dropdownBtn = document.querySelector('#profileDropdown button');
    const dropdownMenu = document.querySelector('.profile-menu');

    dropdownBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        dropdownMenu.classList.toggle('hidden');
    });

    // Close dropdown when clicking elsewhere
    document.addEventListener('click', function () {
        dropdownMenu.classList.add('hidden');
    });

    dropdownMenu.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("currentUser"); // clear session

        window.location.href = "index.html"; // redirect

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

        const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
        const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

        // Initialize structure
        if (range === 7) {

            days.forEach(day => totals[day] = 0);

        } else if (range === 30) {

            totals = {
                "W1":0,
                "W2":0,
                "W3":0,
                "W4":0,
                "W5":0
            };

        } else if (range === 90) {

            months.forEach(m => totals[m] = 0);

        }

        // ===== OTHER REVENUE =====
        revenues.forEach(r => {

            if (!r.startDate) return;

            const d = new Date(r.startDate);

            if (d < startDate || d > today) return;

            let key;

            if (range === 7) {

                key = days[d.getDay()];

            } else if (range === 30) {

                const diffDays = Math.floor((today - d) / (1000*60*60*24));
                const weekIndex = Math.floor(diffDays / 7) + 1;
                key = `W${weekIndex}`;

            } else {

                key = months[d.getMonth()];

            }

            if (totals[key] !== undefined) {
                totals[key] += Number(r.amount) || 0;
            }

        });

        // ===== PR PACKAGES =====
        packages.forEach(p => {

            if (p.status?.toLowerCase() !== "completed") return;
            if (!p.endDate) return;

            const d = new Date(p.endDate);

            if (d < startDate || d > today) return;

            let key;

            if (range === 7) {

                key = days[d.getDay()];

            } else if (range === 30) {

                const diffDays = Math.floor((today - d) / (1000*60*60*24));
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



    // Modify this in your existing dashboard.js
async function loadUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    try {
        const response = await fetch(`http://localhost:5000/api/user-profile?email=${currentUser.email}`);
        const user = await response.json();
        document.getElementById('userName').textContent = user.name;
        // Update trust score if you have a span for it
    } catch (error) {
        console.error("Failed to fetch user data:", error);
    }
}

// ===== GENERATE DASHBOARD DATA =====
function generateDashboardData() {
    generatePlatformDistribution();
    generateCreativeBoard();
    generateCalendar();
    
}

async function loadRevenueChart() {

    try {

        const res = await fetch(`${API_BASE}/packages?email=${currentUser.email}`);
        const data = await res.json();

        currentPackages = data || [];

       

    } catch (err) {
        console.error("Failed to load packages:", err);
    }

}

function generatePlatformDistribution() {
    const container = document.getElementById('platformDistribution');
    const platforms = [
        { name: 'Instagram', percentage: 45, color: 'from-pink-500 to-purple-500' },
        { name: 'YouTube', percentage: 30, color: 'from-red-500 to-red-700' },
        { name: 'TikTok', percentage: 15, color: 'from-black to-gray-700' },
        { name: 'Twitter', percentage: 10, color: 'from-blue-400 to-blue-600' }
    ];

    container.innerHTML = '';

    platforms.forEach(platform => {
        const item = document.createElement('div');
        item.className = 'flex items-center justify-between';
        item.innerHTML = `
            <div class="flex items-center">
                <div class="w-3 h-3 rounded-full bg-gradient-to-r ${platform.color} mr-3"></div>
                <span class="text-gray-700">${platform.name}</span>
            </div>
            <div class="flex items-center">
                <div class="w-32 bg-gray-200 rounded-full h-2 mr-3">
                    <div class="bg-gradient-to-r ${platform.color} h-2 rounded-full" style="width: ${platform.percentage}%"></div>
                </div>
                <span class="font-medium">${platform.percentage}%</span>
            </div>
        `;
        container.appendChild(item);
    });
}

// ===== OPEN MODAL =====
document.getElementById("addContentBtn").onclick = function () {
    const modal = document.getElementById("contentModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
};

// ===== CLOSE MODAL =====
function closeContentModal() {
    const modal = document.getElementById("contentModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

// ===== GENERATE CREATIVE BOARD =====
function generateCreativeBoard(){

    const board = document.getElementById('creativeBoard');

    const items =
        JSON.parse(localStorage.getItem("creativeBoardItems")) || [];

    board.innerHTML = "";

    const statusColors = {
        Scheduled:'bg-blue-100 text-blue-800',
        Editing:'bg-yellow-100 text-yellow-800',
        Draft:'bg-gray-100 text-gray-800',
        Published:'bg-green-100 text-green-800'
    };

    items.forEach(item => {

        const displayDate = formatContentDate(item.date);

        const div = document.createElement("div");

        div.className =
        "flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50";

        div.innerHTML = `
        <div class="flex items-center">

            <div class="w-10 h-10 rounded-lg bg-gradient-to-r from-purple-100 to-blue-100 flex items-center justify-center mr-4">
                <i class="fab fa-${item.platform.toLowerCase()} text-purple-600"></i>
            </div>

            <div>
                <h4 class="font-medium">${item.title}</h4>
                <p class="text-sm text-gray-500">${displayDate}</p>
            </div>

        </div>

        <span class="px-3 py-1 rounded-full text-xs font-medium ${statusColors[item.status]}">
            ${item.status}
        </span>
        `;

        board.appendChild(div);
    });
}

function saveContent(){

    const title = document.getElementById("contentTitle").value;
    const platform = document.getElementById("contentPlatform").value;
    const status = document.getElementById("contentStatus").value;
    const date = document.getElementById("contentDate").value;

    let items = JSON.parse(localStorage.getItem("creativeBoardItems")) || [];

    items.push({
        id: Date.now(),
        title,
        platform,
        status,
        date
    });

    localStorage.setItem("creativeBoardItems", JSON.stringify(items));

    generateCreativeBoard();

    closeContentModal();   // close modal

    document.getElementById("contentTitle").value = "";
    document.getElementById("contentDate").value = "";
}
function formatContentDate(dateString){

    if(!dateString) return "";

    const today = new Date();
    const contentDate = new Date(dateString);

    today.setHours(0,0,0,0);
    contentDate.setHours(0,0,0,0);

    const diff = (contentDate - today) / (1000*60*60*24);

    if(diff === 0) return "Today";
    if(diff === 1) return "Tomorrow";
    if(diff <= 7 && diff > 1) return "This week";
    if(diff <= 14) return "Next week";

    return contentDate.toLocaleDateString();
}
function deleteContent(id){

    let items =
        JSON.parse(localStorage.getItem("creativeBoardItems")) || [];

    items = items.filter(i => i.id !== id);

    localStorage.setItem("creativeBoardItems", JSON.stringify(items));

    generateCreativeBoard();
}
generateCreativeBoard();

let currentDate = new Date();
let events = JSON.parse(localStorage.getItem("calendarEvents")) || {}; // store events
let selectedDay = null;

function generateCalendar() {

    const calendar = document.getElementById("calendarView");
    const monthYear = document.getElementById("monthYear");

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const today = new Date();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const monthNames = [
        "January","February","March","April","May","June",
        "July","August","September","October","November","December"
    ];

    monthYear.innerText = `${monthNames[month]} ${year}`;

    let html = `
    <div class="grid grid-cols-7 text-center font-medium text-gray-500 mb-2">
        <div>Sun</div><div>Mon</div><div>Tue</div>
        <div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
    </div>
    `;

    html += `<div class="grid grid-cols-7 gap-2">`;

    // empty boxes before month starts
    for (let i = 0; i < firstDay; i++) {
        html += `<div></div>`;
    }

    for (let day = 1; day <= lastDate; day++) {

        const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

        const dateKey = `${year}-${month+1}-${day}`;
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

function showMonthEvents(){

    const container = document.getElementById("monthEvents");
    container.innerHTML = "<h3 class='font-semibold mb-2'>Events</h3>";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth()+1;

    let found = false;

    for(let date in events){

        const [y,m,d] = date.split("-");

        if(parseInt(y)==year && parseInt(m)==month){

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

    if(!found){
        container.innerHTML += `<div class="text-gray-400">No events this month</div>`;
    }
}
function addEvent(day){
    selectedDay = day;

    const modal = document.getElementById("eventModal");
    modal.classList.remove("hidden");
}
function closeModal(){
    document.getElementById("eventModal").classList.add("hidden");
}

function saveEvent(){

    const title = document.getElementById("eventTitle").value;
    const hour = document.getElementById("eventHour").value;
    const minute = document.getElementById("eventMinute").value;
    const period = document.getElementById("eventPeriod").value;

    if(!title || !hour || !minute){
    alert("Please fill all fields");
    return;
}

const time = `${hour}:${minute} ${period}`;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth()+1;

    const dateKey = `${year}-${month}-${selectedDay}`;

    if(!events[dateKey]){
        events[dateKey] = [];
    }

    events[dateKey].push({
    title: title,
    time: time
});

localStorage.setItem("calendarEvents", JSON.stringify(events));

    closeModal();

    document.getElementById("eventTitle").value="";
    document.getElementById("eventTitle").value="";
document.getElementById("eventHour").value="";
document.getElementById("eventMinute").value="";
document.getElementById("eventPeriod").value="AM";

    generateCalendar();
    showMonthEvents();
  
}


function nextMonth(){
    currentDate.setMonth(currentDate.getMonth()+1);
    generateCalendar();
}

function prevMonth(){
    currentDate.setMonth(currentDate.getMonth()-1);
    generateCalendar();
}

generateCalendar();



// ===== LOAD SECTION CONTENT =====

// new accounts will go here
let socialAccounts = [];

function loadSocialMediaContent(container) {
    container.innerHTML = `
        <div class="mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Social Media Accounts</h2>
            <p class="text-gray-600">Connect and manage your platforms</p>
        </div>

        <!-- FORM -->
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

        <!-- ACCOUNTS -->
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

            // reload accounts from backend
            await loadUserSocialAccounts(container);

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

async function loadUserSocialAccounts(container) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/social/user?email=${encodeURIComponent(currentUser.email)}`
        );

        const data = await response.json();

        if (data.status !== "success") {
            socialAccounts = [];
            loadSocialMediaContent(container);
            return;
        }

        socialAccounts = (data.accounts || []).map(acc => ({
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
            growth: `${acc.growth >= 0 ? '+' : ''}${formatFollowers(Math.abs(acc.growth || 0))}`,
            posts: String(acc.posts || 0),
            engagement: `${acc.engagementRate || 0}%`,
            connected: true
        }));

        loadSocialMediaContent(container);
    } catch (err) {
        console.error("Load social accounts error:", err);
    }
}

function formatFollowers(value) {
    value = Number(value || 0);
    if (value >= 1000000) return (value / 1000000).toFixed(1) + "M";
    if (value >= 1000) return (value / 1000).toFixed(1) + "K";
    return String(value);
}


// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}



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

// Add CSS for the sidebar navigation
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
    
    /* PR Packages Status Filters */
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
        generateRevenueChart();   // chart only for revenue page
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
        const container = document.getElementById('settingsSection');
        if (container) loadSettingsContent(container);
    }
}
