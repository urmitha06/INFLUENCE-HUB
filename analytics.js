// ===== LOAD ANALYTICS CONTENT =====
function loadAnalyticsContent(container) {
    container.innerHTML = `
        <!-- Header -->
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
            
            <!-- Quick Stats -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                <div class="bg-gradient-to-r from-purple-50 to-white p-4 rounded-xl border border-purple-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">Audience Growth</p>
                            <p class="text-2xl font-bold text-gray-800">+12.4%</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                            <i class="fas fa-users text-purple-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">+8.2K new followers</p>
                </div>
                
                <div class="bg-gradient-to-r from-blue-50 to-white p-4 rounded-xl border border-blue-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">Engagement Rate</p>
                            <p class="text-2xl font-bold text-gray-800">4.8%</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <i class="fas fa-heart text-blue-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">Above industry avg. 3.2%</p>
                </div>
                
                <div class="bg-gradient-to-r from-green-50 to-white p-4 rounded-xl border border-green-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">Content Performance</p>
                            <p class="text-2xl font-bold text-gray-800">87%</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                            <i class="fas fa-chart-line text-green-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">Meeting or exceeding goals</p>
                </div>
                
                <div class="bg-gradient-to-r from-orange-50 to-white p-4 rounded-xl border border-orange-100">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-500">ROI</p>
                            <p class="text-2xl font-bold text-gray-800">3.2x</p>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                            <i class="fas fa-chart-pie text-orange-600"></i>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2">Return on investment</p>
                </div>
            </div>
        </div>
        
        <!-- Main Analytics Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <!-- Platform Performance -->
            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-semibold">Platform Performance</h3>
                    <div class="flex items-center space-x-2">
                        <span class="text-sm text-gray-500">Engagement Score</span>
                        <span class="text-sm font-medium bg-purple-100 text-purple-800 px-2 py-1 rounded">Weighted</span>
                    </div>
                </div>
                <div class="space-y-4" id="platformPerformance">
                    <!-- Platform performance will be generated here -->
                </div>
            </div>
            
            <!-- Audience Demographics -->
            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 class="text-lg font-semibold mb-6">Audience Demographics</h3>
                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-4">
                        <div>
                            <h4 class="text-sm font-medium text-gray-700 mb-2">Age Groups</h4>
                            <div class="space-y-2">
                                <div class="flex justify-between items-center">
                                    <span class="text-sm">18-24</span>
                                    <div class="flex items-center">
                                        <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-blue-500 h-2 rounded-full" style="width: 35%"></div>
                                        </div>
                                        <span class="text-sm font-medium">35%</span>
                                    </div>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-sm">25-34</span>
                                    <div class="flex items-center">
                                        <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-purple-500 h-2 rounded-full" style="width: 42%"></div>
                                        </div>
                                        <span class="text-sm font-medium">42%</span>
                                    </div>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-sm">35-44</span>
                                    <div class="flex items-center">
                                        <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-green-500 h-2 rounded-full" style="width: 18%"></div>
                                        </div>
                                        <span class="text-sm font-medium">18%</span>
                                    </div>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-sm">45+</span>
                                    <div class="flex items-center">
                                        <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-orange-500 h-2 rounded-full" style="width: 5%"></div>
                                        </div>
                                        <span class="text-sm font-medium">5%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="space-y-4">
                        <div>
                            <h4 class="text-sm font-medium text-gray-700 mb-2">Gender Distribution</h4>
                            <div class="flex items-center justify-center h-32">
                                <div class="relative w-32 h-32">
                                    <!-- Female slice -->
                                    <div class="absolute inset-0">
                                        <div class="w-full h-full rounded-full border-8 border-pink-500" style="clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 50%);"></div>
                                    </div>
                                    <!-- Male slice -->
                                    <div class="absolute inset-0">
                                        <div class="w-full h-full rounded-full border-8 border-blue-500" style="clip-path: polygon(50% 50%, 0% 50%, 0% 0%, 100% 0%, 100% 50%);"></div>
                                    </div>
                                    <div class="absolute inset-0 flex items-center justify-center">
                                        <div class="text-center">
                                            <div class="text-lg font-bold">68%</div>
                                            <div class="text-xs text-gray-500">Female</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="flex justify-center space-x-4 mt-2">
                                <div class="flex items-center">
                                    <div class="w-3 h-3 rounded-full bg-pink-500 mr-2"></div>
                                    <span class="text-sm">Female</span>
                                </div>
                                <div class="flex items-center">
                                    <div class="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                                    <span class="text-sm">Male</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Content Performance -->
    
        
        <!-- Bottom Row: Growth Trends & Goals -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Growth Trends -->
            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 class="text-lg font-semibold mb-6">Growth Trends</h3>
                <div class="h-64 flex items-end space-x-1" id="growthTrendsChart">
                    <!-- Growth chart will be generated here -->
                </div>
                <div class="grid grid-cols-3 gap-4 mt-6">
                    <div class="text-center p-3 bg-blue-50 rounded-lg">
                        <p class="text-2xl font-bold text-blue-600">+24%</p>
                        <p class="text-xs text-gray-600">Engagement</p>
                    </div>
                    <div class="text-center p-3 bg-purple-50 rounded-lg">
                        <p class="text-2xl font-bold text-purple-600">+18%</p>
                        <p class="text-xs text-gray-600">Reach</p>
                    </div>
                    <div class="text-center p-3 bg-green-50 rounded-lg">
                        <p class="text-2xl font-bold text-green-600">+32%</p>
                        <p class="text-xs text-gray-600">Followers</p>
                    </div>
                </div>
            </div>
            
            <!-- Performance Goals -->
            <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-semibold">Performance Goals</h3>
                    <button class="text-purple-600 hover:text-purple-700 text-sm font-medium">
                        <i class="fas fa-edit mr-1"></i> Edit Goals
                    </button>
                </div>
                <div class="space-y-6" id="performanceGoals">
                    <!-- Goals will be generated here -->
                </div>
                <div class="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                    <div class="flex items-center">
                        <div class="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                            <i class="fas fa-trophy text-purple-600"></i>
                        </div>
                        <div>
                            <p class="font-medium text-gray-800">Overall Progress</p>
                            <p class="text-sm text-gray-600">You're on track to hit 78% of your monthly goals</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Insights & Recommendations -->
        <div class="mt-8">
            <h3 class="text-lg font-semibold mb-4">Insights & Recommendations</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-gradient-to-r from-blue-50 to-white p-4 rounded-xl border border-blue-100">
                    <div class="flex items-start mb-3">
                        <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                            <i class="fas fa-lightbulb text-blue-600"></i>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-800">Content Timing</h4>
                            <p class="text-sm text-gray-600 mt-1">Posts published between 6-8 PM get 42% more engagement</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <button class="text-blue-600 text-sm font-medium">Schedule Now →</button>
                    </div>
                </div>
                
                <div class="bg-gradient-to-r from-green-50 to-white p-4 rounded-xl border border-green-100">
                    <div class="flex items-start mb-3">
                        <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mr-3 flex-shrink-0">
                            <i class="fas fa-chart-line text-green-600"></i>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-800">Video Content</h4>
                            <p class="text-sm text-gray-600 mt-1">Video posts perform 3.2x better than images on Instagram</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <button class="text-green-600 text-sm font-medium">Create Video →</button>
                    </div>
                </div>
                
                <div class="bg-gradient-to-r from-purple-50 to-white p-4 rounded-xl border border-purple-100">
                    <div class="flex items-start mb-3">
                        <div class="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center mr-3 flex-shrink-0">
                            <i class="fas fa-users text-purple-600"></i>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-800">Audience Growth</h4>
                            <p class="text-sm text-gray-600 mt-1">Your TikTok audience is growing 58% faster than other platforms</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <button class="text-purple-600 text-sm font-medium">Focus Here →</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Initialize Analytics functionality
    initAnalyticsSection();
}

// ===== ANALYTICS SECTION FUNCTIONALITY =====
async function initAnalyticsSection() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser && currentUser.email === "demo@influencehub.com") {
        await loadDemoAnalytics();
        startDemoAnalyticsRefresh();
    } else {
        generatePlatformPerformance();
        generateGrowthTrendsChart();
        generatePerformanceGoals();
    }

    setupAnalyticsListeners();
}
let demoAnalyticsIntervalStarted = false;

function startDemoAnalyticsRefresh() {
    if (demoAnalyticsIntervalStarted) return;
    demoAnalyticsIntervalStarted = true;

    setInterval(() => {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        const analyticsSection = document.getElementById('analyticsSection');
        const selectedPeriod = document.getElementById("analyticsPeriod")?.value || "30days";

        if (
            currentUser &&
            currentUser.email === "demo@influencehub.com" &&
            analyticsSection &&
            !analyticsSection.classList.contains('hidden')
        ) {
            loadDemoAnalytics(selectedPeriod);
        }
    }, 5000);
}
async function loadDemoAnalytics(period = null) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    const selectedPeriod =
        period || document.getElementById("analyticsPeriod")?.value || "30days";

    try {
        const res = await fetch(`http://localhost:5000/api/social?email=${currentUser.email}`);
        const data = await res.json();

        if (data.status !== "success" || !data.accounts) return;

        const periodData = buildDemoPeriodData(data.accounts, selectedPeriod);

        renderDemoQuickStats(periodData, selectedPeriod);
        renderDemoPlatformPerformance(periodData.platforms, selectedPeriod);
        renderDemoTopContentTable(periodData.platforms, selectedPeriod);
        renderDemoGrowthTrendsChart(periodData.platforms, selectedPeriod);
        renderDemoPerformanceGoals(periodData.platforms, selectedPeriod);
    } catch (err) {
        console.error("Error loading demo analytics:", err);
    }
}

function buildDemoPeriodData(accounts, period) {
    const multipliers = {
        "7days":  { followerScale: 0.18, viewsScale: 0.22, growthBoost: 0.8, scoreBoost: 0.95 },
        "30days": { followerScale: 1.00, viewsScale: 1.00, growthBoost: 1.0, scoreBoost: 1.00 },
        "90days": { followerScale: 2.40, viewsScale: 2.80, growthBoost: 1.25, scoreBoost: 1.08 },
        "year":   { followerScale: 8.50, viewsScale: 9.20, growthBoost: 1.6, scoreBoost: 1.18 }
    };

    const config = multipliers[period] || multipliers["30days"];

    const platforms = accounts.map(account => {
        const followers = Math.round((account.followers || 0) * config.followerScale);
        const avgViews = Math.round((account.avgViews || 0) * config.viewsScale);
        const growth = Math.round((account.growth || 0) * config.growthBoost);
        const engagementRate = Number(
            Math.min(10, Math.max(1, (account.engagementRate || 0) * config.scoreBoost)).toFixed(1)
        );

        return {
            ...account,
            followers,
            avgViews,
            growth,
            engagementRate
        };
    });

    const totalFollowers = platforms.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalGrowth = platforms.reduce((sum, a) => sum + (a.growth || 0), 0);
    const totalViews = platforms.reduce((sum, a) => sum + (a.avgViews || 0), 0);
    const avgEngagement = platforms.length
        ? Number((platforms.reduce((sum, a) => sum + (a.engagementRate || 0), 0) / platforms.length).toFixed(1))
        : 0;

    return {
        period,
        platforms,
        totals: {
            totalFollowers,
            totalGrowth,
            totalViews,
            avgEngagement
        }
    };
}
function renderDemoQuickStats(periodData, period) {
    const { totalFollowers, totalGrowth, totalViews, avgEngagement } = periodData.totals;

    const growthPercent = ((totalGrowth / Math.max(totalFollowers - totalGrowth, 1)) * 100).toFixed(1);
    const performanceScore = Math.min(
        100,
        Math.round((avgEngagement * 12) + (totalGrowth > 0 ? 25 : 10))
    );
    const roiValue = (1.8 + (avgEngagement / 4)).toFixed(1);

    const purpleStat = document.querySelector('.bg-gradient-to-r.from-purple-50 .text-2xl');
    const blueStat = document.querySelector('.bg-gradient-to-r.from-blue-50 .text-2xl');
    const greenStat = document.querySelector('.bg-gradient-to-r.from-green-50 .text-2xl');
    const orangeStat = document.querySelector('.bg-gradient-to-r.from-orange-50 .text-2xl');

    if (purpleStat) purpleStat.textContent = `${totalGrowth >= 0 ? '+' : ''}${growthPercent}%`;
    if (blueStat) blueStat.textContent = `${avgEngagement}%`;
    if (greenStat) greenStat.textContent = `${performanceScore}%`;
    if (orangeStat) orangeStat.textContent = `${roiValue}x`;

    const labels = {
        "7days": "last 7 days",
        "30days": "last 30 days",
        "90days": "last 90 days",
        "year": "this year"
    };

    const purpleSub = document.querySelector('.bg-gradient-to-r.from-purple-50 .text-xs');
    const blueSub = document.querySelector('.bg-gradient-to-r.from-blue-50 .text-xs');
    const greenSub = document.querySelector('.bg-gradient-to-r.from-green-50 .text-xs');
    const orangeSub = document.querySelector('.bg-gradient-to-r.from-orange-50 .text-xs');

    if (purpleSub) purpleSub.textContent = `${totalGrowth >= 0 ? '+' : ''}${totalGrowth.toLocaleString()} followers in ${labels[period]}`;
    if (blueSub) blueSub.textContent = `Across ${periodData.platforms.length} demo platforms`;
    if (greenSub) greenSub.textContent = `${totalViews.toLocaleString()} combined avg views`;
    if (orangeSub) orangeSub.textContent = `Demo profile performance for ${labels[period]}`;
}

function renderDemoPlatformPerformance(accounts, period) {
    const container = document.getElementById('platformPerformance');
    if (!container) return;

    const platformColors = {
        Instagram: 'from-pink-500 to-purple-500',
        YouTube: 'from-red-500 to-orange-500',
        TikTok: 'from-black to-gray-700',
        X: 'from-blue-400 to-cyan-500',
        Twitter: 'from-blue-400 to-cyan-500'
    };

    const platformIcons = {
        Instagram: 'fab fa-instagram',
        YouTube: 'fab fa-youtube',
        TikTok: 'fab fa-tiktok',
        X: 'fas fa-comment',
        Twitter: 'fab fa-twitter'
    };

    container.innerHTML = '';

    accounts.forEach(account => {
        const engagementScore = Math.min(
            10,
            ((account.engagementRate || 0) * 1.2) + ((account.avgViews || 0) / 50000)
        ).toFixed(1);

        const scoreWidth = (engagementScore / 10) * 100;

        const div = document.createElement('div');
        div.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
        div.innerHTML = `
            <div class="flex items-center">
                <div class="w-10 h-10 rounded-lg bg-gradient-to-r ${platformColors[account.platform] || 'from-gray-500 to-gray-700'} flex items-center justify-center mr-3">
                    <i class="${platformIcons[account.platform] || 'fas fa-share-alt'} text-white"></i>
                </div>
                <div>
                    <h4 class="font-medium text-gray-800">${account.platform}</h4>
                    <div class="flex items-center text-sm text-gray-500">
                        <span>${Number(account.followers || 0).toLocaleString()} followers</span>
                        <span class="mx-2">•</span>
                        <span class="${(account.growth || 0) >= 0 ? 'text-green-600' : 'text-red-600'} font-medium">
                            ${(account.growth || 0) >= 0 ? '+' : ''}${account.growth || 0}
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
                        <div class="bg-gradient-to-r ${platformColors[account.platform] || 'from-gray-500 to-gray-700'} h-2 rounded-full" style="width: ${scoreWidth}%"></div>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}


function renderDemoGrowthTrendsChart(accounts) {
    const chart = document.getElementById('growthTrendsChart');
    if (!chart) return;

    const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalViews = accounts.reduce((sum, a) => sum + (a.avgViews || 0), 0);
    const avgEngagement = accounts.reduce((sum, a) => sum + (a.engagementRate || 0), 0) / accounts.length;

    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];

    const followers = [
        Math.round(totalFollowers * 0.78 / 1000),
        Math.round(totalFollowers * 0.83 / 1000),
        Math.round(totalFollowers * 0.88 / 1000),
        Math.round(totalFollowers * 0.94 / 1000),
        Math.round(totalFollowers / 1000)
    ];

    const engagement = [
        Math.max(1, avgEngagement - 0.6),
        Math.max(1, avgEngagement - 0.4),
        Math.max(1, avgEngagement - 0.2),
        Math.max(1, avgEngagement - 0.1),
        avgEngagement
    ];

    const reach = [
        Math.round(totalViews * 0.65),
        Math.round(totalViews * 0.72),
        Math.round(totalViews * 0.81),
        Math.round(totalViews * 0.91),
        Math.round(totalViews)
    ];

    const maxValue = Math.max(
        ...followers,
        ...engagement.map(e => e * 100),
        ...reach.map(r => r / 100)
    );

    chart.innerHTML = '';

    weeks.forEach((week, index) => {
        const followerHeight = (followers[index] / maxValue) * 120;
        const engagementHeight = ((engagement[index] * 100) / maxValue) * 120;
        const reachHeight = ((reach[index] / 100) / maxValue) * 120;

        const weekDiv = document.createElement('div');
        weekDiv.className = 'flex flex-col items-center flex-1';
        weekDiv.innerHTML = `
            <div class="flex items-end w-full justify-center space-x-1 mb-2">
                <div class="w-1/3 bg-gradient-to-t from-blue-500 to-blue-300 rounded-t" style="height: ${followerHeight}px"></div>
                <div class="w-1/3 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: ${engagementHeight}px"></div>
                <div class="w-1/3 bg-gradient-to-t from-purple-500 to-purple-300 rounded-t" style="height: ${reachHeight}px"></div>
            </div>
            <div class="text-xs text-gray-500">${week}</div>
        `;
        chart.appendChild(weekDiv);
    });

    // remove ALL previous legends
    chart.parentNode.querySelectorAll('.demo-growth-legend').forEach(el => el.remove());

    const legend = document.createElement('div');
    legend.className = 'demo-growth-legend flex justify-center space-x-4 mt-4 text-xs';
    legend.innerHTML = `
        <div class="flex items-center">
            <div class="w-3 h-3 bg-blue-500 rounded mr-1"></div>
            <span>Followers</span>
        </div>
        <div class="flex items-center">
            <div class="w-3 h-3 bg-green-500 rounded mr-1"></div>
            <span>Engagement %</span>
        </div>
        <div class="flex items-center">
            <div class="w-3 h-3 bg-purple-500 rounded mr-1"></div>
            <span>Reach</span>
        </div>
    `;
    chart.parentNode.appendChild(legend);

    // update the 3 small stat boxes below the chart
    const statCards = chart.parentNode.querySelectorAll('.grid.grid-cols-3 .text-2xl');
    if (statCards.length >= 3) {
        const engagementGrowth = Math.max(1, Math.round(((engagement[4] - engagement[0]) / engagement[0]) * 100));
        const reachGrowth = Math.max(1, Math.round(((reach[4] - reach[0]) / reach[0]) * 100));
        const followersGrowth = Math.max(1, Math.round(((followers[4] - followers[0]) / followers[0]) * 100));

        statCards[0].textContent = `+${engagementGrowth}%`;
        statCards[1].textContent = `+${reachGrowth}%`;
        statCards[2].textContent = `+${followersGrowth}%`;
    }
}

function renderDemoDemographics(accounts) {
    const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    if (!totalFollowers) return;

    const instagram = accounts.find(a => a.platform === 'Instagram')?.followers || 0;
    const youtube = accounts.find(a => a.platform === 'YouTube')?.followers || 0;
    const tiktok = accounts.find(a => a.platform === 'TikTok')?.followers || 0;
    const x = accounts.find(a => a.platform === 'X')?.followers || 0;

    let age18 = Math.min(60, Math.max(20, Math.round((tiktok / totalFollowers) * 100) + 8));
    let age25 = Math.min(55, Math.max(20, Math.round((instagram / totalFollowers) * 100) + 8));
    let age35 = Math.max(8, Math.round((youtube / totalFollowers) * 100));
    let age45 = 100 - age18 - age25 - age35;

    if (age45 < 3) {
        age45 = 3;
        age35 = Math.max(8, 100 - age18 - age25 - age45);
    }

    const values = [age18, age25, age35, age45];
    const rows = document.querySelectorAll('#analyticsSection .space-y-2 > .flex.justify-between.items-center');

    rows.forEach((row, index) => {
        const innerBar = row.querySelector('.h-2.rounded-full');
        const percentText = row.querySelector('.text-sm.font-medium');
        if (innerBar) innerBar.style.width = `${values[index]}%`;
        if (percentText) percentText.textContent = `${values[index]}%`;
    });

    const female = Math.min(80, Math.max(45, Math.round(((instagram + tiktok) / totalFollowers) * 100)));
    const male = 100 - female;

    const centerValue = document.querySelector('#analyticsSection .relative.w-32.h-32 .text-lg.font-bold');
    const centerLabel = document.querySelector('#analyticsSection .relative.w-32.h-32 .text-xs.text-gray-500');
    const genderTexts = document.querySelectorAll('#analyticsSection .flex.justify-center.space-x-4.mt-2 .text-sm');

    if (centerValue) centerValue.textContent = `${female}%`;
    if (centerLabel) centerLabel.textContent = 'Female';

    if (genderTexts.length >= 2) {
        genderTexts[0].textContent = `Female ${female}%`;
        genderTexts[1].textContent = `Male ${male}%`;
    }
}

function renderDemoOverallProgress(accounts) {
    const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalPosts = accounts.reduce((sum, a) => sum + (a.posts || 0), 0);
    const totalViews = accounts.reduce((sum, a) => sum + (a.avgViews || 0), 0);
    const avgEngagement = accounts.reduce((sum, a) => sum + (a.engagementRate || 0), 0) / accounts.length;

    const progressValues = [
        totalFollowers / (totalFollowers + 20000),
        totalPosts / (totalPosts + 40),
        totalViews / (totalViews + 50000),
        avgEngagement / 8.5
    ];

    const overall = Math.round((progressValues.reduce((a, b) => a + b, 0) / progressValues.length) * 100);

    const progressText = document.querySelector('#analyticsSection .mt-6.p-4.bg-gradient-to-r.from-purple-50.to-blue-50 .text-sm.text-gray-600');
    if (progressText) {
        progressText.textContent = `You're on track to hit ${overall}% of your monthly goals`;
    }
}
function renderDemoInsights(accounts) {
    const insightCards = document.querySelectorAll('#analyticsSection .mt-8 .grid.grid-cols-1.md\\:grid-cols-3.gap-4 > div');
    if (insightCards.length < 3) return;

    const fastestGrowth = [...accounts].sort((a, b) => (b.growth || 0) - (a.growth || 0))[0];
    const bestEngagement = [...accounts].sort((a, b) => (b.engagementRate || 0) - (a.engagementRate || 0))[0];
    const highestViews = [...accounts].sort((a, b) => (b.avgViews || 0) - (a.avgViews || 0))[0];

    const card1Title = insightCards[0].querySelector('h4');
    const card1Text = insightCards[0].querySelector('.text-sm.text-gray-600.mt-1');

    const card2Title = insightCards[1].querySelector('h4');
    const card2Text = insightCards[1].querySelector('.text-sm.text-gray-600.mt-1');

    const card3Title = insightCards[2].querySelector('h4');
    const card3Text = insightCards[2].querySelector('.text-sm.text-gray-600.mt-1');

    if (card1Title) card1Title.textContent = 'Best Engagement';
    if (card1Text) card1Text.textContent = `${bestEngagement.platform} is leading with ${bestEngagement.engagementRate}% engagement`;

    if (card2Title) card2Title.textContent = 'Highest Reach';
    if (card2Text) card2Text.textContent = `${highestViews.platform} is averaging ${Number(highestViews.avgViews).toLocaleString()} views`;

    if (card3Title) card3Title.textContent = 'Fastest Growth';
    if (card3Text) card3Text.textContent = `${fastestGrowth.platform} gained ${fastestGrowth.growth >= 0 ? '+' : ''}${fastestGrowth.growth} in the latest refresh`;
}

function renderDemoPerformanceGoals(accounts) {
    const container = document.getElementById('performanceGoals');
    if (!container) return;

    const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalPosts = accounts.reduce((sum, a) => sum + (a.posts || 0), 0);
    const avgEngagement = accounts.reduce((sum, a) => sum + (a.engagementRate || 0), 0) / accounts.length;
    const totalViews = accounts.reduce((sum, a) => sum + (a.avgViews || 0), 0);

    const goals = [
        { name: 'Monthly Followers', target: totalFollowers + 20000, current: totalFollowers, color: 'from-blue-500 to-cyan-500' },
        { name: 'Engagement Rate', target: 8.5, current: Number(avgEngagement.toFixed(1)), color: 'from-green-500 to-emerald-500' },
        { name: 'Content Published', target: totalPosts + 40, current: totalPosts, color: 'from-purple-500 to-pink-500' },
        { name: 'Views Target', target: totalViews + 50000, current: totalViews, color: 'from-orange-500 to-red-500' }
    ];

    container.innerHTML = '';

    goals.forEach(goal => {
        const percentage = Math.min(Math.round((goal.current / goal.target) * 100), 100);

        const goalDiv = document.createElement('div');
        goalDiv.className = 'space-y-2';
        goalDiv.innerHTML = `
            <div class="flex justify-between text-sm">
                <span class="font-medium text-gray-700">${goal.name}</span>
                <span class="font-medium">${goal.current.toLocaleString()} / ${goal.target.toLocaleString()}</span>
            </div>
            <div class="flex items-center">
                <div class="flex-1 bg-gray-200 rounded-full h-2">
                    <div class="bg-gradient-to-r ${goal.color} h-2 rounded-full" style="width: ${percentage}%"></div>
                </div>
                <span class="ml-3 text-sm font-medium ${percentage >= 80 ? 'text-green-600' : percentage >= 50 ? 'text-yellow-600' : 'text-red-600'}">
                    ${percentage}%
                </span>
            </div>
        `;
        container.appendChild(goalDiv);
    });
}
function setupAnalyticsListeners() {
    // Period selector
    const periodSelect = document.getElementById('analyticsPeriod');
    if (periodSelect) {
        periodSelect.addEventListener('change', function() {
            updateAnalyticsByPeriod(this.value);
        });
    }
    
    // Export button
    const exportBtn = document.getElementById('exportAnalyticsBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            alert('Analytics data exported successfully!');
        });
    }
}

function generatePlatformPerformance() {
    const container = document.getElementById('platformPerformance');
    if (!container) return;
    
    const platforms = [
        {
            name: 'Instagram',
            icon: 'fab fa-instagram',
            color: 'from-pink-500 to-purple-500',
            engagementScore: 8.7,
            growth: '+12.4%',
            followers: '45.2K',
            posts: 24
        },
        {
            name: 'YouTube',
            icon: 'fab fa-youtube',
            color: 'from-red-500 to-orange-500',
            engagementScore: 7.9,
            growth: '+8.2%',
            followers: '128K',
            posts: 12
        },
        {
            name: 'TikTok',
            icon: 'fab fa-tiktok',
            color: 'from-black to-gray-700',
            engagementScore: 9.2,
            growth: '+24.8%',
            followers: '89.5K',
            posts: 31
        },
        {
            name: 'Twitter',
            icon: 'fab fa-twitter',
            color: 'from-blue-400 to-cyan-500',
            engagementScore: 6.5,
            growth: '+5.1%',
            followers: '21.4K',
            posts: 42
        }
    ];
    
    container.innerHTML = '';
    
    platforms.forEach(platform => {
        const scoreWidth = (platform.engagementScore / 10) * 100;
        
        const platformDiv = document.createElement('div');
        platformDiv.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
        platformDiv.innerHTML = `
            <div class="flex items-center">
                <div class="w-10 h-10 rounded-lg bg-gradient-to-r ${platform.color} flex items-center justify-center mr-3">
                    <i class="${platform.icon} text-white"></i>
                </div>
                <div>
                    <h4 class="font-medium text-gray-800">${platform.name}</h4>
                    <div class="flex items-center text-sm text-gray-500">
                        <span>${platform.followers} followers</span>
                        <span class="mx-2">•</span>
                        <span class="text-green-600 font-medium">${platform.growth}</span>
                    </div>
                </div>
            </div>
            
            <div class="flex items-center space-x-4">
                <div class="text-right">
                    <div class="text-lg font-bold text-gray-800">${platform.engagementScore}/10</div>
                    <div class="text-xs text-gray-500">Engagement</div>
                </div>
                <div class="w-24">
                    <div class="flex justify-between text-xs text-gray-500 mb-1">
                        <span>0</span>
                        <span>10</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-gradient-to-r ${platform.color} h-2 rounded-full" style="width: ${scoreWidth}%"></div>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(platformDiv);
    });
}


function generateGrowthTrendsChart() {
    const chart = document.getElementById('growthTrendsChart');
    if (!chart) return;
    
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
    const followers = [820, 950, 1100, 1250, 1420];
    const engagement = [3.2, 3.8, 4.1, 4.5, 4.8];
    const reach = [4500, 5200, 6100, 7200, 8200];
    
    const maxValue = Math.max(...followers, ...engagement.map(e => e * 100), ...reach.map(r => r / 10));
    
    chart.innerHTML = '';
    
    weeks.forEach((week, index) => {
        const followerHeight = (followers[index] / maxValue) * 120;
        const engagementHeight = (engagement[index] * 100 / maxValue) * 120;
        const reachHeight = (reach[index] / 10 / maxValue) * 120;
        
        const weekDiv = document.createElement('div');
        weekDiv.className = 'flex flex-col items-center flex-1';
        weekDiv.innerHTML = `
            <div class="flex items-end w-full justify-center space-x-1 mb-2">
                <div class="w-1/3 bg-gradient-to-t from-blue-500 to-blue-300 rounded-t" style="height: ${followerHeight}px"></div>
                <div class="w-1/3 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: ${engagementHeight}px"></div>
                <div class="w-1/3 bg-gradient-to-t from-purple-500 to-purple-300 rounded-t" style="height: ${reachHeight}px"></div>
            </div>
            <div class="text-xs text-gray-500">${week}</div>
        `;
        chart.appendChild(weekDiv);
    });
    
    // Add legend
    const legend = document.createElement('div');
    legend.className = 'flex justify-center space-x-4 mt-4 text-xs';
    legend.innerHTML = `
        <div class="flex items-center">
            <div class="w-3 h-3 bg-blue-500 rounded mr-1"></div>
            <span>Followers</span>
        </div>
        <div class="flex items-center">
            <div class="w-3 h-3 bg-green-500 rounded mr-1"></div>
            <span>Engagement %</span>
        </div>
        <div class="flex items-center">
            <div class="w-3 h-3 bg-purple-500 rounded mr-1"></div>
            <span>Reach (100s)</span>
        </div>
    `;
    chart.parentNode.appendChild(legend);
}

function generatePerformanceGoals() {
    const container = document.getElementById('performanceGoals');
    if (!container) return;
    
    const goals = [
        { name: 'Monthly Followers', target: 10000, current: 8240, color: 'from-blue-500 to-cyan-500' },
        { name: 'Engagement Rate', target: 5.0, current: 4.8, color: 'from-green-500 to-emerald-500' },
        { name: 'Content Published', target: 30, current: 24, color: 'from-purple-500 to-pink-500' },
        { name: 'Revenue Target', target: 15000, current: 12450, color: 'from-orange-500 to-red-500' }
    ];
    
    container.innerHTML = '';
    
    goals.forEach(goal => {
        const percentage = Math.min(Math.round((goal.current / goal.target) * 100), 100);
        
        const goalDiv = document.createElement('div');
        goalDiv.className = 'space-y-2';
        goalDiv.innerHTML = `
            <div class="flex justify-between text-sm">
                <span class="font-medium text-gray-700">${goal.name}</span>
                <span class="font-medium">${goal.current.toLocaleString()} / ${goal.target.toLocaleString()}</span>
            </div>
            <div class="flex items-center">
                <div class="flex-1 bg-gray-200 rounded-full h-2">
                    <div class="bg-gradient-to-r ${goal.color} h-2 rounded-full" style="width: ${percentage}%"></div>
                </div>
                <span class="ml-3 text-sm font-medium ${percentage >= 80 ? 'text-green-600' : percentage >= 50 ? 'text-yellow-600' : 'text-red-600'}">
                    ${percentage}%
                </span>
            </div>
        `;
        container.appendChild(goalDiv);
    });
}

function updateAnalyticsByPeriod(period) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser && currentUser.email === "demo@influencehub.com") {
        loadDemoAnalytics(period);
        return;
    }

    const stats = {
        '7days': { growth: '+2.4%', engagement: '4.9%', performance: '92%', roi: '2.8x' },
        '30days': { growth: '+12.4%', engagement: '4.8%', performance: '87%', roi: '3.2x' },
        '90days': { growth: '+28.5%', engagement: '4.6%', performance: '84%', roi: '3.5x' },
        'year': { growth: '+142%', engagement: '4.2%', performance: '79%', roi: '4.1x' }
    };

    if (stats[period]) {
        document.querySelectorAll('.bg-gradient-to-r.from-purple-50 .text-2xl')[0].textContent = stats[period].growth;
        document.querySelectorAll('.bg-gradient-to-r.from-blue-50 .text-2xl')[0].textContent = stats[period].engagement;
        document.querySelectorAll('.bg-gradient-to-r.from-green-50 .text-2xl')[0].textContent = stats[period].performance;
        document.querySelectorAll('.bg-gradient-to-r.from-orange-50 .text-2xl')[0].textContent = stats[period].roi;
    }

    generateGrowthTrendsChart();
}

// Add CSS for analytics section
const analyticsStyle = document.createElement('style');
analyticsStyle.textContent = `
    #growthTrendsChart {
        position: relative;
        padding-bottom: 40px;
    }
    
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
    
    /* Custom scrollbar for tables */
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
document.head.appendChild(analyticsStyle);