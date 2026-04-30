// ===== LOAD ANALYTICS CONTENT =====
function loadAnalyticsContent(container) {
    container.innerHTML = `
        <div class="mb-8">
            <div class="flex justify-between items-center">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
                    <p class="text-gray-600">Deep insights and performance metrics across all platforms</p>
                </div>
                <div class="flex space-x-3">
                    <select id="analyticsPeriod" class="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="7days">Last 7 days</option>
                        <option value="30days" selected>Last 30 days</option>
                        <option value="90days">Last 90 days</option>
                        <option value="year">This Year</option>
                    </select>
                    <button id="exportAnalyticsBtn" class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 flex items-center">
                        <i class="fas fa-download mr-2"></i> Export
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div class="bg-gradient-to-r from-purple-50 to-white p-4 rounded-xl border border-purple-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">Audience Growth</p>
                            <p class="text-2xl font-bold text-gray-800">+0%</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                            <i class="fas fa-users text-purple-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">0 new followers this period</p>
                </div>

                <div class="bg-gradient-to-r from-blue-50 to-white p-4 rounded-xl border border-blue-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">Engagement Rate</p>
                            <p class="text-2xl font-bold text-gray-800">0%</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <i class="fas fa-heart text-blue-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">Across all active platforms</p>
                </div>

                <div class="bg-gradient-to-r from-green-50 to-white p-4 rounded-xl border border-green-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">Content Performance</p>
                            <p class="text-2xl font-bold text-gray-800">0%</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                            <i class="fas fa-chart-line text-green-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">Based on views, posts, and engagement</p>
                </div>
            </div>
        </div>

        <div id="channelInsights" class="mb-6"></div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-semibold">Platform Performance</h3>
                    <div class="flex items-center space-x-2">
                        <span class="text-sm text-gray-500">Engagement Score</span>
                        <span class="text-sm font-medium bg-purple-100 text-purple-800 px-2 py-1 rounded">Weighted</span>
                    </div>
                </div>
                <div class="space-y-4" id="platformPerformance"></div>
            </div>

            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-semibold">Performance Goals</h3>
                    <button id="editGoalsBtn" class="text-purple-600 hover:text-purple-700 text-sm font-medium" type="button">
                           <i class="fas fa-edit mr-1"></i> Edit Goals
                    </button>

                </div>
                <div class="space-y-6" id="performanceGoals"></div>
                <div class="space-y-6 mt-4" id="customGoals"></div>
                <div id="performanceSummary" class="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                    <div class="flex items-center">
                        <div class="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                            <i class="fas fa-trophy text-purple-600"></i>
                        </div>
                        <div>
                            <p class="font-medium text-gray-800">Progress Summary</p>
                            <p class="text-sm text-gray-600">Your current performance snapshot will appear here.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    initAnalyticsSection();
}

// ===== ANALYTICS SECTION FUNCTIONALITY =====
let demoAnalyticsIntervalStarted = false;

async function initAnalyticsSection() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    const period = document.getElementById("analyticsPeriod")?.value || "30days";
    await loadUnifiedAnalytics(period);

    if (currentUser.email === "demo@influencehub.com") {
        startDemoAnalyticsRefresh();
    }

    setupAnalyticsListeners();
}

function startDemoAnalyticsRefresh() {
    if (demoAnalyticsIntervalStarted) return;
    demoAnalyticsIntervalStarted = true;

    setInterval(() => {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        const analyticsSection = document.getElementById("analyticsSection");
        const selectedPeriod = document.getElementById("analyticsPeriod")?.value || "30days";

        if (
            currentUser &&
            currentUser.email === "demo@influencehub.com" &&
            analyticsSection &&
            !analyticsSection.classList.contains("hidden")
        ) {
            loadUnifiedAnalytics(selectedPeriod);
        }
    }, 5000);
}

async function loadUnifiedAnalytics(period = null) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    const selectedPeriod =
        period || document.getElementById("analyticsPeriod")?.value || "30days";

    try {
        let accounts = [];

        if (currentUser.email === "demo@influencehub.com") {
            // demo → use demo API
            const res = await fetch(`http://localhost:5000/api/social?email=${encodeURIComponent(currentUser.email)}`);
            const data = await res.json();
            accounts = (data.status === "success" && Array.isArray(data.accounts)) ? data.accounts : [];
        } else {
            // REAL USERS → use DB accounts
            const res = await fetch(`http://localhost:5000/api/social/user?email=${encodeURIComponent(currentUser.email)}`);
            const data = await res.json();
            accounts = (data.status === "success" && Array.isArray(data.accounts)) ? data.accounts : [];
        }

        console.log("Analytics Accounts:", accounts); // DEBUG

        const snapshot = buildAnalyticsSnapshot(accounts, selectedPeriod);

        renderUnifiedQuickStats(snapshot);
        renderChannelInsights(snapshot);
        renderUnifiedPlatformPerformance(snapshot.platforms, selectedPeriod);
        renderUnifiedPerformanceGoals(snapshot.platforms);
        renderRecommendations(snapshot);

    } catch (err) {
        console.error("Error loading analytics:", err);
    }
}

// ===== DATA BUILDERS =====
function getSeedAnalyticsAccounts(email) {
    const seed = (email || "user@example.com").length;

    return [
        {
            platform: "Instagram",
            followers: 12000 + (seed * 130),
            growth: 240 + (seed * 8),
            posts: 48 + seed,
            engagementRate: 4.2,
            avgViews: 8200 + (seed * 120)
        },
        {
            platform: "YouTube",
            followers: 8500 + (seed * 110),
            growth: 180 + (seed * 6),
            posts: 26 + Math.floor(seed / 2),
            engagementRate: 5.1,
            avgViews: 10400 + (seed * 150)
        },
        {
            platform: "TikTok",
            followers: 15300 + (seed * 160),
            growth: 360 + (seed * 10),
            posts: 72 + seed,
            engagementRate: 6.3,
            avgViews: 14300 + (seed * 180)
        }
    ];
}

function buildAnalyticsSnapshot(accounts, period = "30days") {
    const configs = {
        "7days":  { followerScale: 0.20, growthScale: 0.75, viewScale: 0.30 },
        "30days": { followerScale: 1.00, growthScale: 1.00, viewScale: 1.00 },
        "90days": { followerScale: 2.20, growthScale: 1.20, viewScale: 2.40 },
        "year":   { followerScale: 7.50, growthScale: 1.60, viewScale: 8.50 }
    };

    const config = configs[period] || configs["30days"];
    const safeAccounts = Array.isArray(accounts) ? accounts : [];

    const platforms = safeAccounts.map(acc => {
        const followers = Math.round((Number(acc.followers) || 0) * config.followerScale);
        const growth = Math.round((Number(acc.growth) || 0) * config.growthScale);
        const avgViews = Math.round((Number(acc.avgViews) || 0) * config.viewScale);
        const engagementRate = Number(acc.engagementRate || 0);
        const posts = Number(acc.posts || 0);

        const score = Math.min(
            100,
            Math.round(
                (engagementRate * 8) +
                Math.min(25, posts / 4) +
                Math.min(35, Math.abs(growth) / 20) +
                Math.min(20, avgViews / 5000)
            )
        );

        return {
            ...acc,
            followers,
            growth,
            avgViews,
            engagementRate,
            posts,
            score
        };
    });

    const totalFollowers = platforms.reduce((sum, p) => sum + p.followers, 0);
    const totalGrowth = platforms.reduce((sum, p) => sum + p.growth, 0);
    const avgEngagement = platforms.length
        ? Number((platforms.reduce((sum, p) => sum + p.engagementRate, 0) / platforms.length).toFixed(1))
        : 0;

    const contentPerformance = Math.min(
        100,
        Math.round(
            (avgEngagement * 12) +
            Math.min(30, totalGrowth / 100) +
            Math.min(20, totalFollowers / 10000)
        )
    );

    return {
        period,
        platforms,
        totals: {
            totalFollowers,
            totalGrowth,
            avgEngagement,
            contentPerformance
        }
    };
}

// ===== NEW 3 USER-FRIENDLY FUNCTIONS =====
function renderChannelInsights(snapshot) {
    const container = document.getElementById("channelInsights");
    if (!container) return;

    const platforms = snapshot.platforms || [];
    const totals = snapshot.totals || {};

    if (!platforms.length) {
        container.innerHTML = `
            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-gray-500">
                No analytics data available yet.
            </div>
        `;
        return;
    }

    const sorted = [...platforms].sort((a, b) => b.score - a.score);
    const best = sorted[0];
    const weakest = sorted[sorted.length - 1];

    const healthScore = Math.min(
        100,
        Math.round(
            (totals.avgEngagement * 10) +
            Math.min(35, totals.totalGrowth / 100) +
            Math.min(25, totals.totalFollowers / 10000)
        )
    );

    let growthMessage = "Stable growth";
    if (totals.totalGrowth > 2000) growthMessage = "Strong growth";
    else if (totals.totalGrowth > 500) growthMessage = "Healthy growth";
    else if (totals.totalGrowth <= 0) growthMessage = "Needs improvement";

    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-white p-5 rounded-xl shadow-md border border-gray-100">
                <p class="text-sm text-gray-500 mb-1">Channel Health</p>
                <p class="text-2xl font-bold text-gray-800">${healthScore}/100</p>
                <p class="text-xs text-gray-500 mt-2">${growthMessage}</p>
            </div>

            <div class="bg-white p-5 rounded-xl shadow-md border border-gray-100">
                <p class="text-sm text-gray-500 mb-1">Best Platform</p>
                <p class="text-2xl font-bold text-gray-800">${best.platform}</p>
                <p class="text-xs text-green-600 mt-2">Score ${best.score} • ${best.engagementRate}% engagement</p>
            </div>

            <div class="bg-white p-5 rounded-xl shadow-md border border-gray-100">
                <p class="text-sm text-gray-500 mb-1">Needs Attention</p>
                <p class="text-2xl font-bold text-gray-800">${weakest.platform}</p>
                <p class="text-xs text-yellow-600 mt-2">Score ${weakest.score} • improve consistency/content</p>
            </div>
        </div>
    `;
}

function renderRecommendations(snapshot) {
    const container = document.getElementById("analyticsRecommendations");
    if (!container) return;

    const platforms = snapshot.platforms || [];
    const totals = snapshot.totals || {};
    const recommendations = [];

    if (!platforms.length) {
        container.innerHTML = "";
        return;
    }

    const best = [...platforms].sort((a, b) => b.score - a.score)[0];

    if (totals.avgEngagement < 3) {
        recommendations.push("Your engagement is low. Try more interactive posts like reels, polls, or short videos.");
    } else if (totals.avgEngagement >= 5) {
        recommendations.push("Your engagement is strong. Keep posting the content style that is already working.");
    }

    if (totals.totalGrowth <= 0) {
        recommendations.push("Your audience growth is flat. Increase consistency and posting frequency.");
    } else if (totals.totalGrowth > 1000) {
        recommendations.push("Your audience is growing well. This is a good time to post more of your best-performing content.");
    }

    if (best) {
        recommendations.push(`${best.platform} is your strongest platform right now. Focus more effort there for faster results.`);
    }

    const lowPostPlatform = platforms.find(p => p.posts < 20);
    if (lowPostPlatform) {
        recommendations.push(`${lowPostPlatform.platform} has low posting activity. More regular posting may improve reach.`);
    }

    container.innerHTML = `
        <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 class="text-lg font-semibold mb-4">Recommendations</h3>
            <div class="space-y-3">
                ${recommendations.map(item => `
                    <div class="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <i class="fas fa-lightbulb text-yellow-500 mt-1"></i>
                        <p class="text-sm text-gray-700">${item}</p>
                    </div>
                `).join("")}
            </div>
        </div>
    `;
}

function renderUnifiedQuickStats(snapshot) {
    const { totalFollowers, totalGrowth, avgEngagement, contentPerformance } = snapshot.totals;

    const growthPercent = ((totalGrowth / Math.max(totalFollowers - totalGrowth, 1)) * 100).toFixed(1);

    const purpleStat = document.querySelector('.bg-gradient-to-r.from-purple-50 .text-2xl');
    const blueStat = document.querySelector('.bg-gradient-to-r.from-blue-50 .text-2xl');
    const greenStat = document.querySelector('.bg-gradient-to-r.from-green-50 .text-2xl');

    const purpleSub = document.querySelector('.bg-gradient-to-r.from-purple-50 .text-xs');
    const blueSub = document.querySelector('.bg-gradient-to-r.from-blue-50 .text-xs');
    const greenSub = document.querySelector('.bg-gradient-to-r.from-green-50 .text-xs');

    if (purpleStat) purpleStat.textContent = `${totalGrowth >= 0 ? '+' : ''}${growthPercent}%`;
    if (blueStat) blueStat.textContent = `${avgEngagement}%`;
    if (greenStat) greenStat.textContent = `${contentPerformance}%`;

    if (purpleSub) purpleSub.textContent = `${totalGrowth >= 0 ? '+' : ''}${totalGrowth.toLocaleString()} followers this period`;
    if (blueSub) blueSub.textContent = `Across ${snapshot.platforms.length} platforms`;
    if (greenSub) greenSub.textContent = `Based on views, growth, and engagement`;
}

// ===== EXISTING SECTIONS REUSED WITH COMMON RENDERERS =====
function renderUnifiedPlatformPerformance(accounts, period) {
    const container = document.getElementById("platformPerformance");
    if (!container) return;

    const platformColors = {
        Instagram: "from-pink-500 to-purple-500",
        YouTube: "from-red-500 to-orange-500",
        TikTok: "from-black to-gray-700",
        X: "from-blue-400 to-cyan-500",
        Twitter: "from-blue-400 to-cyan-500",
        Facebook: "from-blue-500 to-indigo-500"
    };

    const platformIcons = {
        Instagram: "fab fa-instagram",
        YouTube: "fab fa-youtube",
        TikTok: "fab fa-tiktok",
        X: "fas fa-comment",
        Twitter: "fab fa-twitter",
        Facebook: "fab fa-facebook"
    };

    container.innerHTML = "";

    accounts.forEach(account => {
        const engagementScore = Math.min(
            10,
            ((account.engagementRate || 0) * 1.2) + ((account.avgViews || 0) / 50000)
        ).toFixed(1);

        const scoreWidth = (engagementScore / 10) * 100;

        const div = document.createElement("div");
        div.className = "flex items-center justify-between p-3 bg-gray-50 rounded-lg";
        div.innerHTML = `
            <div class="flex items-center">
                <div class="w-10 h-10 rounded-lg bg-gradient-to-r ${platformColors[account.platform] || "from-gray-500 to-gray-700"} flex items-center justify-center mr-3">
                    <i class="${platformIcons[account.platform] || "fas fa-share-alt"} text-white"></i>
                </div>
                <div>
                    <h4 class="font-medium text-gray-800">${account.platform}</h4>
                    <div class="flex items-center text-sm text-gray-500">
                        <span>${Number(account.followers || 0).toLocaleString()} followers</span>
                        <span class="mx-2">•</span>
                        <span class="${(account.growth || 0) >= 0 ? "text-green-600" : "text-red-600"} font-medium">
                            ${(account.growth || 0) >= 0 ? "+" : ""}${account.growth || 0}
                        </span>
                    </div>
                </div>
            </div>

            <div class="flex items-center space-x-4">
                <div class="text-right">
                    <div class="text-lg font-bold text-gray-800">${engagementScore}/10</div>
                    <div class="text-xs text-gray-500">${period}</div>
                </div>
                <div class="w-24">
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-gradient-to-r ${platformColors[account.platform] || "from-gray-500 to-gray-700"} h-2 rounded-full" style="width: ${scoreWidth}%"></div>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function getCurrentUserEmail() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    return currentUser?.email || "guest";
}

function getPerformanceGoalsKey() {
    return `performance_goals_${getCurrentUserEmail()}`;
}

function getCustomGoalsKey() {
    return `user_custom_goals_${getCurrentUserEmail()}`;
}

function renderUnifiedPerformanceGoals(accounts = []) {
    const container = document.getElementById("performanceGoals");
    if (!container) return;

    const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalPosts = accounts.reduce((sum, a) => sum + (a.posts || 0), 0);
    const avgEngagement = accounts.length
        ? accounts.reduce((sum, a) => sum + (a.engagementRate || 0), 0) / accounts.length
        : 0;
    const totalViews = accounts.reduce((sum, a) => sum + (a.avgViews || 0), 0);

    const defaultGoals = [
        { name: "Monthly Followers", current: totalFollowers, target: Math.max(totalFollowers + 5000, 10000), color: "from-purple-500 to-pink-500" },
        { name: "Monthly Posts", current: totalPosts, target: Math.max(totalPosts + 15, 50), color: "from-blue-500 to-cyan-500" },
        { name: "Avg Engagement", current: Number(avgEngagement.toFixed(1)), target: 8.0, color: "from-green-500 to-emerald-500" },
        { name: "Reach / Views", current: totalViews, target: Math.max(totalViews + 15000, 50000), color: "from-orange-500 to-red-500" }
    ];

    const savedGoals = JSON.parse(localStorage.getItem(getPerformanceGoalsKey())) || {};
    const goals = defaultGoals.map(goal => ({
        ...goal,
        target: savedGoals[goal.name] || goal.target
    }));

    container.innerHTML = "";

    goals.forEach(goal => {
        const percentage = Math.min(100, Math.round((goal.current / goal.target) * 100));
        const completed = percentage >= 100;

        const goalDiv = document.createElement("div");
        goalDiv.innerHTML = `
            <div class="flex justify-between text-sm">
                <span class="font-medium text-gray-700">${goal.name}</span>
                <span class="font-medium">
                    ${Number(goal.current).toLocaleString()} / ${Number(goal.target).toLocaleString()}
                    ${completed ? " ✅ Completed" : ""}
                </span>
            </div>

            <div class="flex items-center mt-2">
                <div class="flex-1 bg-gray-200 rounded-full h-2">
                    <div class="bg-gradient-to-r ${goal.color} h-2 rounded-full" style="width: ${percentage}%"></div>
                </div>
                <span class="ml-3 text-sm font-medium ${completed ? "text-green-600" : percentage >= 50 ? "text-yellow-600" : "text-red-600"}">
                    ${percentage}%
                </span>
            </div>

            ${completed ? `
                <p class="text-xs text-green-600 mt-1">
                    Target reached! You can increase this goal for next month.
                </p>
            ` : ""}
        `;

        container.appendChild(goalDiv);
    });

    window.currentAnalyticsGoals = goals;
   const summaryBox = document.getElementById("performanceSummary");

if (summaryBox && goals.length > 0) {
    const overall = Math.round(
        goals.reduce((sum, g) => sum + Math.min(100, (g.current / g.target) * 100), 0) / goals.length
    );

    const textEl = summaryBox.querySelector("p.text-sm");

    if (textEl) {
        textEl.innerHTML =
            `You are on track to achieve <strong>${overall}%</strong> of your goals this month.`;
    }
}
}
function openEditGoalsModal() {
    const oldModal = document.getElementById("editGoalsModal");
    if (oldModal) oldModal.remove();

    const goals = window.currentAnalyticsGoals || [];
    const modal = document.createElement("div");
    modal.id = "editGoalsModal";
    modal.className = "fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]";

    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 class="text-xl font-bold mb-4">Edit Performance Goals</h2>

            <div class="space-y-4">
                ${goals.map(goal => `
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">${goal.name}</label>
                        <input type="number" data-goal="${goal.name}" value="${goal.target}"
                            class="goal-input w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500">
                    </div>
                `).join("")}
            </div>

            <div class="flex justify-end gap-3 mt-6">
                <button onclick="document.getElementById('editGoalsModal').remove()"
                    class="px-4 py-2 bg-gray-200 rounded-lg">
                    Cancel
                </button>

                <button onclick="saveEditedGoals()"
                    class="px-4 py-2 bg-purple-600 text-white rounded-lg">
                    Save Goals
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

function saveEditedGoals() {
    const inputs = document.querySelectorAll(".goal-input");
    const goals = {};

    inputs.forEach(input => {
        goals[input.dataset.goal] = Number(input.value);
    });

    localStorage.setItem(getPerformanceGoalsKey(), JSON.stringify(goals));

    document.getElementById("editGoalsModal")?.remove();

    const period = document.getElementById("analyticsPeriod")?.value || "30days";
    loadUnifiedAnalytics(period);
}


// ===== LISTENERS =====
function setupAnalyticsListeners() {
    const periodSelect = document.getElementById("analyticsPeriod");
    if (periodSelect && !periodSelect.dataset.bound) {
        periodSelect.dataset.bound = "true";
        periodSelect.addEventListener("change", function () {
            updateAnalyticsByPeriod(this.value);
        });
    }

    const editBtn = document.getElementById("editGoalsBtn");
    if (editBtn && !editBtn.dataset.bound) {
        editBtn.dataset.bound = "true";
        editBtn.addEventListener("click", function () {
            openEditGoalsModal(); 
        });
    }

    const exportBtn = document.getElementById("exportAnalyticsBtn");
    if (exportBtn && !exportBtn.dataset.bound) {
        exportBtn.dataset.bound = "true";
        exportBtn.addEventListener("click", function () {
            showAnalyticsExportMessage();
        });
    }
}

function updateAnalyticsByPeriod(period) {
    loadUnifiedAnalytics(period);
}

function showAnalyticsExportMessage() {
    const existing = document.getElementById("analyticsExportToast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "analyticsExportToast";
    toast.className = "fixed bottom-6 right-6 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl z-[9999]";
    toast.textContent = "Analytics export will be available here.";
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2500);
}

// Function to add a new custom goal from your modal
function addCustomPerformanceGoal() {
    const name = document.getElementById("newGoalName").value;
    const target = parseInt(document.getElementById("newGoalTarget").value);
    
    if (!name || !target) return alert("Please enter both name and target!");

    // Get existing custom goals or start new array
    const customGoals = JSON.parse(localStorage.getItem(getCustomGoalsKey())) || [];
    
    // Add the new goal object
    customGoals.push({
        id: Date.now(),
        name: name,
        current: 0, // New goals start at 0
        target: target,
        color: "from-indigo-500 to-purple-500"
    });

    // Save and refresh the UI
    localStorage.setItem(getCustomGoalsKey(), JSON.stringify(customGoals));
    renderUnifiedPerformanceGoals(); // This will now show the new goal
}
// ===== HELPERS =====
const analyticsStyle = document.createElement("style");
analyticsStyle.textContent = `
    .analytics-tooltip {
        position: absolute;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 8px 12px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        font-size: 12px;
        z-index: 10;
        pointer-events: none;
    }

    .platform-score {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        font-weight: bold;
    }

    .overflow-x-auto::-webkit-scrollbar {
        height: 6px;
    }

    .overflow-x-auto::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
    }

    .overflow-x-auto::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 3px;
    }

    .overflow-x-auto::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }
`;

if (!document.getElementById("analytics-style-tag")) {
    analyticsStyle.id = "analytics-style-tag";
    document.head.appendChild(analyticsStyle);
}