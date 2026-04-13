let socialMediaIntervalStarted = false;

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

function renderSocialCards(accounts) {
    const container = document.getElementById("socialMediaSection");
    if (!container) return;

    container.innerHTML = `
        <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-800">Social Media</h2>
            <p class="text-gray-600">Track your social accounts</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${accounts.map(account => `
                <div class="bg-white p-6 rounded-2xl shadow-md border">
                    <div class="flex items-center gap-4 mb-4">
                        <img src="${account.avatar}" class="w-14 h-14 rounded-full" alt="${account.displayName}">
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
                            <p class="font-bold">${account.followers.toLocaleString()}</p>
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
                            <p class="font-bold">${account.avgViews.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            `).join("")}
        </div>
    `;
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
            document.visibilityState === "visible"
        ) {
            loadSocialMedia();
        }
    }, 5000);
}