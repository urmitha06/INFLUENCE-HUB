let socialMediaIntervalStarted = false;
let isAddPlatformOpen = false;
async function loadSocialMedia() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) return;

    try {
        const res = await fetch(`http://localhost:5000/api/social?email=${currentUser.email}`);
        const data = await res.json();

        if (data.status === "success") {
            renderSocialCards(data.accounts);
            if (typeof loadTotalFollowers === "function") {
         loadTotalFollowers();
        }
        }
    } catch (err) {
        console.error("Error:", err);
    }
}

function getPlatformIcon(platform) {
    const p = (platform || "").toLowerCase();

    if (p === "instagram") return "fab fa-instagram";
    if (p === "youtube") return "fab fa-youtube";
    if (p === "tiktok") return "fab fa-tiktok";
    if (p === "twitter" || p === "x") return "fab fa-twitter";
    if (p === "facebook") return "fab fa-facebook";
    if (p === "linkedin") return "fab fa-linkedin";

    return "fas fa-share-alt";
}

function getPlatformBg(platform) {
    const p = (platform || "").toLowerCase();

    if (p === "instagram") return "from-pink-500 to-rose-500";
    if (p === "youtube") return "from-red-500 to-orange-500";
    if (p === "tiktok") return "from-gray-800 to-black";
    if (p === "twitter" || p === "x") return "from-blue-400 to-blue-600";
    if (p === "facebook") return "from-blue-600 to-cyan-600";
    if (p === "linkedin") return "from-blue-700 to-sky-600";

    return "from-purple-500 to-indigo-600";
}

function renderSocialCards(accounts) {
    const container = document.getElementById("socialMediaSection");
    if (!container) return;

    container.innerHTML = `
    <div class="mb-8 flex justify-between items-center">
        <div>
            <h2 class="text-2xl font-bold text-gray-800">Social Media</h2>
            <p class="text-gray-600">Track your social accounts</p>
        </div>

        <button id="addPlatformBtn"
            class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
            <i class="fas fa-plus"></i> Add Platform
        </button>
    </div>

    <!-- ADD PLATFORM FORM (hidden by default) -->
    <div id="addPlatformFormContainer" class="hidden mb-6">
        <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <h3 class="text-lg font-semibold mb-4">Connect Platform</h3>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select id="platformName" class="border p-2 rounded-lg">
                    <option value="">Platform</option>
                    <option value="Instagram">Instagram</option>
                    <option value="YouTube">YouTube</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Twitter">Twitter</option>
                    <option value="Facebook">Facebook</option>
                </select>

                <input id="platformIdentifier"
                    placeholder="Channel Name / ID"
                    class="border p-2 rounded-lg" />

                <input id="apiKey"
                    placeholder="API Key"
                    class="border p-2 rounded-lg" />

                <div class="flex gap-2">
               <button id="savePlatformBtn"
                    class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                    Save
                </button>

                <button id="cancelPlatformBtn"
                    class="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400">
                    Cancel
                </button>
            </div>
            </div>

            <p id="formMessage" class="text-sm mt-2"></p>
        </div>
    </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${accounts.map(account => `
                <div class="bg-white p-6 rounded-2xl shadow-md border">
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-14 h-14 rounded-full bg-gradient-to-r ${getPlatformBg(account.platform)} flex items-center justify-center text-white text-xl">
                            <i class="${getPlatformIcon(account.platform)}"></i>
                        </div>

                        <div>
                            <h3 class="font-semibold text-lg">
                                ${account.displayName}
                            </h3>
                            <p class="text-sm text-gray-500">
                                @${account.username} • ${account.platform}
                            </p>
                            <p class="text-xs text-gray-400">
                                Helping creators grow
                            </p>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <p class="text-gray-500">Followers</p>
                            <p class="font-bold">${Number(account.followers || 0).toLocaleString()}</p>
                            <p class="text-xs ${Number(account.growth || 0) >= 0 ? 'text-green-500' : 'text-red-500'}">
                                ${Number(account.growth || 0) >= 0 ? '+' : ''}${Number(account.growth || 0)} today
                            </p>
                        </div>

                        <div>
                            <p class="text-gray-500">Posts</p>
                            <p class="font-bold">${account.posts}</p>
                        </div>

                        <div>
                            <p class="text-gray-500">Engagement</p>
                            <p class="font-bold">${account.engagementRate}%</p>
                        </div>

                        <div>
                            <p class="text-gray-500">Avg Views</p>
                            <p class="font-bold">${Number(account.avgViews || 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            `).join("")}
        </div>
    `;

    document.getElementById("addPlatformBtn").onclick = function () {
    const form = document.getElementById("addPlatformFormContainer");
    if (!form) return;

    form.classList.toggle("hidden");
    isAddPlatformOpen = !form.classList.contains("hidden");
};
document.getElementById("cancelPlatformBtn").onclick = function () {
    const form = document.getElementById("addPlatformFormContainer");
    if (!form) return;

    form.classList.add("hidden");  // always close
    isAddPlatformOpen = false;
};
}



function startSocialMediaAutoRefresh() {
    if (socialMediaIntervalStarted) return;
    socialMediaIntervalStarted = true;

    setInterval(() => {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        const socialSection = document.getElementById("socialMediaSection");

        if (
            currentUser &&
            currentUser.email === "demo@influencehub.com" &&
            socialSection &&
            !socialSection.classList.contains("hidden") &&
            document.visibilityState === "visible" &&
            !isAddPlatformOpen
        ) {
            loadSocialMedia();
        }
    }, 5000);
}