const API_BASE = "http://localhost:5000/api";
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
const userEmail = currentUser?.email;
let allRevenueItems = [];

document.addEventListener('DOMContentLoaded', () => {
    // Only load if we are on the revenue section or it exists in DOM
    const closeBtn = document.getElementById('closeRevenueModalBtn');
    const cancelBtn = document.getElementById('cancelRevenueBtn');
    const revenueModal = document.getElementById('revenueModal');
    if (closeBtn) closeBtn.onclick = () => closeRevenueModal();
    if (cancelBtn) cancelBtn.onclick = () => closeRevenueModal();

    if (document.getElementById('revenueSourcesTable')) {
        loadRevenueData();
    }
    const filter = document.getElementById("trendFilter");
    if (filter) {
    controlChartByFilter("all");
    filter.addEventListener("change", () => {
        controlChartByFilter("all");

    });
}});

// Global Event Delegation for Dynamic Buttons
    document.addEventListener('click', (e) => {
        if (e.target.id === 'addRevenueBtn' || e.target.id === 'addFirstRevenueBtn' || e.target.closest('#addRevenueBtn')) {
            openRevenueModal();
        }
        
        if (e.target.classList.contains('revenue-filter')) {
            handleFilterClick(e.target);
        }
    });

    // Handle Form Submission (Unified to use API)
    const revenueForm = document.getElementById('revenueForm');
    if (revenueForm) {
        revenueForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveRevenueSource();
        });
    }
    window.onclick = (event) => {
        if (event.target == revenueModal) {
            closeRevenueModal();
        }}

    document.querySelectorAll('.revenue-filter').forEach(btn => {
    btn.addEventListener('click', function () {

        document.querySelectorAll('.revenue-filter')
            .forEach(b => b.classList.remove('active'));

        this.classList.add('active');

        const period = this.dataset.period;
        updateRevenueStats(period); 
         controlChartByFilter(period);   // 🔥 update cards
    });
});

// ===== DATA LOADING =====
async function loadRevenueData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/revenue?email=${currentUser.email}`);
        const data = await response.json();

        allRevenueItems = data;
        updateRevenueStats("all");
    } catch (err) {
        console.error("Error loading revenue", err);
    }
}

function getFilteredRevenueItems(period) {
    const now = new Date();

    return allRevenueItems.filter(item => {
        const rawDate = item.endDate || item.startDate;
        if (!rawDate) return false;

        const d = new Date(rawDate);

        if (period === "all") return true;

        if (period === "monthly") {
            return d.getMonth() === now.getMonth() &&
                   d.getFullYear() === now.getFullYear();
        }

        if (period === "quarterly") {
            const currentQuarter = Math.floor(now.getMonth() / 3);
            const itemQuarter = Math.floor(d.getMonth() / 3);

            return currentQuarter === itemQuarter &&
                   d.getFullYear() === now.getFullYear();
        }

        if (period === "yearly") {
            return d.getFullYear() === now.getFullYear();
        }

        return true;
    });
}

function updateRevenueStats(period = "all") {
    const filteredItems = getFilteredRevenueItems(period);
    updateRevenueUI(filteredItems);
}

// ===== UI UPDATES =====

function renderCategoryBreakdown(categories, total) {
    const container = document.getElementById('revenueByCategory');
    container.innerHTML = '';
    
    for (const [name, amount] of Object.entries(categories)) {
        const percentage = (amount / total) * 100;
        container.innerHTML += `
            <div>
                <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">${name}</span>
                    <span class="font-semibold">₹${amount.toLocaleString()}</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-teal-500 h-2 rounded-full" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }
}

    let totalCompleted = 0;
    let revenueReceived = 0;
function updateRevenueUI(revenueItems) {

    const tableBody = document.getElementById('revenueSourcesTable');
    const totalDisplay = document.getElementById('totalRevenue');
    const revenueReceivedDisplay = document.getElementById('revenueReceived');
    const activeSourcesDisplay = document.getElementById('activeSources');
    const avgMonthlyDisplay = document.getElementById('avgMonthly');
    const projectedYearlyDisplay = document.getElementById('projectedYearly');

    let totalRevenue = 0;
    let revenueReceived = 0;
    let activeCount = 0;
    const categories = {};

    tableBody.innerHTML = '';

    revenueItems.forEach(item => {

        const amt = parseFloat(item.amount) || 0;

        // TOTAL REVENUE (all statuses)
        totalRevenue += amt;

        // REVENUE RECEIVED (only completed)
        if (item.status.toLowerCase() === "completed") {
            revenueReceived += amt;
        }

        // ACTIVE SOURCES
        if (item.status.toLowerCase() === "active") {
            activeCount++;
        }

        // CATEGORY BREAKDOWN
        categories[item.category] = (categories[item.category] || 0) + amt;

        const displayDate = item.startDate ?
            `${item.startDate}${item.endDate ? ' to ' + item.endDate : ' (Ongoing)'}` :
            '<span class="text-gray-400">Not set</span>';

        tableBody.innerHTML += `
        <tr class="hover:bg-gray-50 border-b">
            <td class="p-4 font-medium text-gray-800">${item.sourceName}</td>
            <td class="p-4 text-sm text-gray-600">${item.category}</td>
            <td class="p-4 text-xs text-gray-500">${displayDate}</td>
            <td class="p-4 font-semibold text-green-600">₹${amt.toLocaleString()}</td>
            <td class="p-4">
                <span class="px-2 py-1 rounded-full text-xs font-medium ${
                    item.status.toLowerCase() === 'active'
                        ? 'bg-green-100 text-green-700'
                        : item.status.toLowerCase() === 'completed'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-yellow-100 text-yellow-700'
                }">
                    ${item.status}
                </span>
            </td>
            <td class="p-4 text-right">
                <button onclick="deleteRevenue('${item.id}')" class="text-red-400 hover:text-red-600">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
        `;
    });

    // UPDATE DASHBOARD CARDS
    if (totalDisplay)
        totalDisplay.textContent = `₹${totalRevenue.toLocaleString()}`;

    if (revenueReceivedDisplay)
        revenueReceivedDisplay.textContent = `₹${revenueReceived.toLocaleString()}`;

    if (activeSourcesDisplay)
        activeSourcesDisplay.textContent = activeCount;

    const avg = revenueItems.length > 0 ? totalRevenue / revenueItems.length : 0;

    if (avgMonthlyDisplay)
        avgMonthlyDisplay.textContent = `₹${Math.round(avg).toLocaleString()}`;

    if (projectedYearlyDisplay)
        projectedYearlyDisplay.textContent = `₹${(totalRevenue * 12).toLocaleString()}`;

    renderCategoryBreakdown(categories, totalRevenue);
}

async function deleteRevenue(id) {

    if (!confirm("Delete this revenue source?")) return;

    try {

        const response = await fetch(`${API_BASE}/revenue/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        // reload dashboard after deletion
        await loadRevenueData();

    } catch (err) {
        console.error("Delete error:", err);
        alert("Failed to delete revenue");
    }
}

function controlChartByFilter(period) {

    const dropdown = document.getElementById("trendFilter");

    if (!dropdown) return;

    if (period === "all") {
    dropdown.disabled = false;
    dropdown.style.opacity = "1";
    dropdown.style.display = "inline-block"; // show it
    loadTrendChart(dropdown.value);

} else {
    dropdown.disabled = true;   // allow selecting week/month/year
    dropdown.style.opacity = "1"; 
    dropdown.style.display = "none";// make sure it's visible

    // Decide which chart period to load depending on filter
    if (period === "monthly") loadTrendChart("month");
    else if (period === "quarterly") loadTrendChart("3months");
    else if (period === "yearly") loadTrendChart("year");
}

}

async function loadTrendChart(period = "6months") {

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
        const res = await fetch(`${API_BASE}/revenue-trends?email=${currentUser.email}&period=${period}`);
        const data = await res.json();

        generateTrendChart(data);

    } catch (err) {
        console.error("Trend chart error", err);
    }
}


// ===== MODAL OPERATIONS =====
function openRevenueModal() {
    const modal = document.getElementById('revenueModal');
    if (modal) {
        document.getElementById('revenueForm').reset();
        modal.classList.remove('hidden');
    }
}

function closeRevenueModal() {
    document.getElementById('revenueModal').classList.add('hidden');
}

async function saveRevenueSource() {

    const editId = document.querySelector('[name="revenueEditId"]')?.value;
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
    alert("User session expired. Please login again.");
    return;
}


    const revenueData = {
        id: editId || 'rev_' + Date.now(),
        userEmail: currentUser.email,
        sourceName: document.getElementById('revenueName').value,
        category: document.getElementById('revenueType').value,
        platform: document.getElementById('revenuePlatform').value,
        amount: parseFloat(document.getElementById('monthlyAverage').value) || 0,
        status: document.getElementById('revenueStatus').value,
        startDate: document.getElementById('revenueStartDate').value,
        endDate: document.getElementById('revenueEndDate').value,
        notes: document.getElementById('revenueNotes').value,
        updatedAt: new Date().toISOString()
    };

    try {


        const response = await fetch(`${API_BASE}/revenue`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(revenueData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        document.getElementById('revenueModal').classList.add("hidden");
        document.getElementById('revenueForm').reset();

        await loadRevenueData();

        if (typeof loadDashboardRevenue === "function") {
         await loadDashboardRevenue();
         }

         if (typeof initDashboardRevenueChart === "function") {
           await initDashboardRevenueChart(7);
        }

    } catch (err) {
        console.error("Error saving revenue:", err);
        alert("Failed to save revenue");
    }
}


function generateTrendChart(data) {

    const chartContainer = document.getElementById('revenueTrendChart');

    if (!data || Object.keys(data).length === 0) {
        chartContainer.innerHTML = `
            <div class="w-full flex items-center justify-center h-full text-gray-400">
                No revenue data available (₹0)
            </div>
        `;
        return;
    }

    const labels = Object.keys(data);
const values = Object.values(data);



    const maxValue = Math.max(...values, 1);

    chartContainer.innerHTML = labels.map((label, i) => {

        const heightPercent = Math.max((values[i] / maxValue) * 100, 5);


    return `
<div class="flex flex-col items-center justify-end w-full group">

    <div style="
        width:30px;
        height:140px;
        background:#e5e7eb;
        border-radius:6px;
        display:flex;
        align-items:flex-end;
        overflow:visible;
        position:relative;
    ">

        <!-- VALUE TOOLTIP -->
        <div style="
            position:absolute;
            bottom:${heightPercent}%;
            left:50%;
            transform:translate(-50%, -6px);
            background:#111;
            color:#fff;
            font-size:11px;
            padding:2px 6px;
            border-radius:4px;
            opacity:0;
            transition:0.2s;
            pointer-events:none;
        " class="tooltip">
            ₹${values[i]}
        </div>

        <!-- BAR -->
        <div style="
            width:100%;
            height:${heightPercent}%;
            background:linear-gradient(to top,#14b8a6,#22c55e);
            border-radius:6px 6px 0 0;
            transition:0.4s;
        " class="bar">
        </div>

    </div>

    <span style="font-size:12px;color:#666;margin-top:6px">
        ${label}
    </span>

</div>
`;


    }).join('');

    // Animate bars after render
   setTimeout(() => {
    const groups = chartContainer.querySelectorAll('.group');

    groups.forEach(g => {
        const tooltip = g.querySelector('.tooltip');
        const bar = g.querySelector('.bar');

        g.addEventListener('mouseenter', () => {
            tooltip.style.opacity = 1;
            bar.style.filter = "brightness(1.2)";
        });

        g.addEventListener('mouseleave', () => {
            tooltip.style.opacity = 0;
            bar.style.filter = "brightness(1)";
        });
    });
}, 100);

}
