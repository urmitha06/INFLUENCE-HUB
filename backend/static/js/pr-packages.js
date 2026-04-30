// PR Packages Management System
let currentPackages = [];
let activeFilter = 'all';

document.addEventListener('DOMContentLoaded', function () {

    const activeSection =
        document.querySelector('.nav-item.active')?.getAttribute('data-section') ||
        localStorage.getItem('activeSection');

    // Run ONLY for PR Packages section
    if (activeSection === 'pr-packages') {
        initPRPackages();
    }

});

function initPRPackages() {
    loadPRPackages();
    setupPRPackageListeners();
    injectPRStyles(); 
    generateRevenueChart(); // ADD THIS// Ensures CSS is applied even if not in a separate file
}

// ===== DATA LOADING & RENDERING =====

function isPRActive() {
    return document
        .querySelector('.nav-item.active')
        ?.getAttribute('data-section') === 'pr-packages';
}

async function loadPRPackages() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/packages?email=${currentUser.email}`
        );

        currentPackages = await response.json();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const updates = [];

        currentPackages.forEach(pkg => {
            if (!pkg.endDate) return;

            const end = new Date(pkg.endDate);
            end.setHours(0, 0, 0, 0);

            const isExpired = end < today;
            if (!isExpired) return;

            const deliverables = Array.isArray(pkg.deliverables) ? pkg.deliverables : [];

            const hasPendingDeliverable = deliverables.some(
                d => (d.status || '').toLowerCase() === 'pending'
            );

            const allCompleted =
                deliverables.length > 0 &&
                deliverables.every(
                    d => (d.status || '').toLowerCase() === 'completed'
                );

            let newStatus = (pkg.status || '').toLowerCase();

            if (deliverables.length === 0) {
                newStatus = "pending";
            } else if (hasPendingDeliverable) {
                newStatus = "pending";
            } else if (allCompleted) {
                newStatus = "completed";
            }
            if (newStatus !== (pkg.status || '').toLowerCase()) {
                pkg.status = newStatus;

                updates.push(
                    fetch('http://localhost:5000/api/packages', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(pkg)
                    })
                );
            }
        });

        if (updates.length) {
            await Promise.all(updates);
        }

        renderPackages();

        if (typeof generateRevenueChart === "function") {
            generateRevenueChart();
        }
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

function renderPackages() {
    const packagesGrid = document.getElementById('prPackagesGrid');
    const emptyState = document.getElementById('emptyPackagesState');

    if (!packagesGrid) return;

    packagesGrid.innerHTML = '';

    const filtered = activeFilter === 'all'
        ? currentPackages
        : currentPackages.filter(pkg =>
            (pkg.status || '').toLowerCase() === activeFilter.toLowerCase()
        );

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        filtered.forEach(pkg => {
            packagesGrid.appendChild(createPackageCard(pkg));
        });
    }

    updatePackageStats(currentPackages);
    updateDropdownStats(currentPackages);
}


// ===== EVENT LISTENERS =====

function setupPRPackageListeners() {
    const addBtn = document.getElementById('addPRPackageBtn');
    const addFirstBtn = document.getElementById('addFirstPackageBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelFormBtn');
    const saveBtn = document.getElementById('savePackageBtn');
   if (saveBtn) saveBtn.onclick = savePRPackage;


    if (addBtn) addBtn.onclick = () => openPackageModal(null);
if (addFirstBtn) addFirstBtn.onclick = () => openPackageModal(null);
if (closeBtn) closeBtn.onclick = () => {
    document.getElementById('prPackageModal').classList.add('hidden');
};
if (cancelBtn) cancelBtn.onclick = () => {
    document.getElementById('prPackageModal').classList.add('hidden');
};

    const prForm = document.getElementById('prPackageForm');


    const filterButtons = document.querySelectorAll('.status-filter');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active', 'bg-blue-600', 'text-white'));
            this.classList.add('active', 'bg-blue-600', 'text-white');
            activeFilter = this.getAttribute('data-status') || 'all';
            renderPackages();
            
        });
    });

    const addDeliverableBtn = document.getElementById('addDeliverableBtn');
    if (addDeliverableBtn) addDeliverableBtn.onclick = () => addDeliverableField();
}

function updateDropdownStats(packages) {

    const activeEl = document.getElementById("activeCollabs");
    const completedEl = document.getElementById("completedCollabs");

    if (!packages) return;

    const active = packages.filter(
        p => p.status?.toLowerCase() === "active"
    ).length;

    const completed = packages.filter(
        p => p.status?.toLowerCase() === "completed"
    ).length;

    if (activeEl) activeEl.textContent = active;
    if (completedEl) completedEl.textContent = completed;
}


// ===== ACTIONS: SAVE & EDIT =====

function addDeliverableField(deliverable = {}) {
    const container = document.getElementById('deliverablesContainer');

    const div = document.createElement('div');
    div.className = "grid grid-cols-3 gap-3 mt-3 items-center";

    div.innerHTML = `
        <select class="deliverable-count border rounded px-3 py-2 w-full">
            <option value="1" ${deliverable.count == 1 ? "selected" : ""}>1</option>
            <option value="2" ${deliverable.count == 2 ? "selected" : ""}>2</option>
            <option value="3" ${deliverable.count == 3 ? "selected" : ""}>3</option>
            <option value="4" ${deliverable.count == 4 ? "selected" : ""}>4</option>
            <option value="5" ${deliverable.count == 5 ? "selected" : ""}>5</option>
        </select>

        <select class="deliverable-type border rounded px-3 py-2 w-full">
            <option value="Reel" ${deliverable.type === "Reel" ? "selected" : ""}>Reel</option>
            <option value="Post" ${deliverable.type === "Post" ? "selected" : ""}>Post</option>
            <option value="Story" ${deliverable.type === "Story" ? "selected" : ""}>Story</option>
            <option value="Short" ${deliverable.type === "Short" ? "selected" : ""}>Short</option>
        </select>

        <select class="deliverable-status border rounded px-3 py-2 w-full">
            <option value="pending" ${(deliverable.status || "").toLowerCase() === "pending" ? "selected" : ""}>Pending</option>
            <option value="completed" ${(deliverable.status || "").toLowerCase() === "completed" ? "selected" : ""}>Completed</option>
        </select>
    `;

    container.appendChild(div);
}
async function savePRPackage(e) {
    const activeSection = document.querySelector('.nav-item.active')?.getAttribute('data-section');
if (activeSection) {
    localStorage.setItem('activeSection', activeSection);
}


    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const editIdInput = document.getElementById('editIndex');
    const isEdit = editIdInput && editIdInput.value !== "";

    const deliverables = [];

document.querySelectorAll('#deliverablesContainer > div').forEach(row => {
    const count = row.querySelector('.deliverable-count')?.value;
    const type = row.querySelector('.deliverable-type')?.value;
    const status = row.querySelector('.deliverable-status')?.value;

    if (type) {
        deliverables.push({
            count: Number(count),
            type,
            status
        });
    }
});
    const pkgData = {
        id: isEdit ? editIdInput.value : `pkg_${Date.now()}`,
        userEmail: currentUser.email,
        brandName: document.getElementById('brandName').value,
        packageType: document.getElementById('packageType').value,
        platform: document.getElementById('platform').value,
        campaignName: document.getElementById('campaignName').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        deliverables: deliverables,
        // Change this line:
        totalValue: Math.round(parseFloat(document.getElementById('totalValueInput').value) || 0),
        status: document.getElementById('packageStatus').value,
        paymentStatus: 'pending',
        notes: document.getElementById('packageNotes').value,
        updatedAt: new Date().toISOString()
    };

    try {
        const response = await fetch('http://localhost:5000/api/packages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pkgData)
        });

        if (response.ok) {

    const activeSection = document.querySelector('.nav-item.active')?.getAttribute('data-section');

    closePackageModal();
await loadPRPackages();
showNotification('Saved successfully!', 'success');
        }

    
    } catch (error) {
        console.error("Save error:", error);
    }
    
    // 3. RETURN FALSE (Extra safety against refresh)
    return false;
}

function openPackageModal(packageId = null) {
    const modal = document.getElementById('prPackageModal');
    const title = document.getElementById('modalTitle');
    const editIdInput = document.getElementById('editIndex');
    
    if (packageId) {
        const pkg = currentPackages.find(p => p.id === packageId);
        if (pkg) {
            title.textContent = 'Edit PR Package';
            editIdInput.value = pkg.id;
            fillFormWithPackageData(pkg);
        }
    } else {
        title.textContent = 'Add New PR Package';
        editIdInput.value = "";
        resetForm();
    }
    modal.classList.remove('hidden');
}

// ===== UTILITIES & UI =====

function createPackageCard(pkg) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1';
    
    // Convert value to a number and format for USD
    const value = Math.round(parseFloat(pkg.totalValue) || 0);
    const formattedValue = `₹${value.toLocaleString('en-IN')}`;

    card.innerHTML = `
        <div class="flex justify-between items-start mb-4">
            <div>
                <h3 class="font-bold text-xl text-gray-800 leading-tight">${pkg.brandName}</h3>
                <p class="text-sm text-blue-600 font-medium mt-1">${pkg.campaignName || 'General Campaign'}</p>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusClass(pkg.status)}">
                ${pkg.status}
            </span>
        </div>
        
        <div class="grid grid-cols-2 gap-4 mb-6 py-4 border-y border-gray-50">
            <div>
                <p class="text-[10px] uppercase text-gray-400 font-bold mb-1">Value</p>
                <p class="font-semibold text-gray-700">${formattedValue}</p>
            </div>
            <div>
                <p class="text-[10px] uppercase text-gray-400 font-bold mb-1">Platform</p>
                <p class="font-semibold text-gray-700 capitalize">${pkg.platform}</p>
            </div>
        </div>

        <div class="flex items-center gap-3">
    <button onclick="openPackageModal('${pkg.id}')" 
        class="flex-1 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-2">
        <i class="fas fa-edit text-xs"></i> Edit Package
    </button>

    <button onclick="deletePackage('${pkg.id}')"
        class="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-2">
        <i class="fas fa-trash text-xs"></i> Delete
    </button>
</div>
    `;
    
    return card;
}

async function deletePackage(packageId) {
    const confirmDelete = confirm("Are you sure you want to delete this package?");
    if (!confirmDelete) return;

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    try {
        const response = await fetch(
            `http://localhost:5000/api/packages/${packageId}?email=${encodeURIComponent(currentUser.email)}`,
            { method: 'DELETE' }
        );

        const data = await response.json();

        if (response.ok && data.status === "success") {
            currentPackages = currentPackages.filter(pkg => pkg.id !== packageId);

            renderPackages(); // one quick redraw only
            showNotification("Package deleted successfully!", "success");
        } else {
            showNotification(data.message || "Failed to delete package", "error");
        }
    } catch (error) {
        console.error("Delete error:", error);
        showNotification("Error deleting package", "error");
    }
}

function getStatusClass(status) {
    const colors = {
        'active': 'bg-blue-100 text-blue-700 border border-blue-200',
        'completed': 'bg-green-100 text-green-700 border border-green-200',
        'draft': 'bg-gray-100 text-gray-600 border border-gray-200',
        'pending': 'bg-amber-100 text-amber-700 border border-amber-200'
    };
    return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
}

function fillFormWithPackageData(pkg) {
    document.getElementById('brandName').value = pkg.brandName || '';
    document.getElementById('campaignName').value = pkg.campaignName || '';
    document.getElementById('packageType').value = pkg.packageType || 'gifted';
    document.getElementById('platform').value = pkg.platform || 'instagram';
    document.getElementById('startDate').value = pkg.startDate || '';
    document.getElementById('endDate').value = pkg.endDate || '';
    document.getElementById('totalValueInput').value = pkg.totalValue || 0;
    document.getElementById('packageStatus').value = pkg.status || 'draft';
    document.getElementById('packageNotes').value = pkg.notes || '';

    const container = document.getElementById('deliverablesContainer');
    container.innerHTML = '';
    if (pkg.deliverables) {
        pkg.deliverables.forEach(d => addDeliverableField(d));
    }
}

function resetForm() {
    const form = document.getElementById('prPackageForm');
    if(form) form.reset();
    document.getElementById('deliverablesContainer').innerHTML = '';
    document.getElementById('editPackageId').value = '';
}

function closePackageModal() {
    document.getElementById('prPackageModal').classList.add('hidden');
    resetForm();
}



function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `fixed bottom-6 right-6 px-6 py-4 rounded-xl text-white shadow-2xl transition-all duration-500 transform translate-x-full z-[9999] flex items-center gap-3 font-medium ${type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.remove('translate-x-full'), 100);
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 500);
    }, 3500);
}

function updatePackageStats(packages) {

    const totalEl = document.getElementById('totalPackages');
    const activeEl = document.getElementById('activePackages');
    const valueEl = document.getElementById('totalValue');
    const receivedEl = document.getElementById('Received');
    const completedEl = document.getElementById('completedPackages');

    // Total Packages
    if (totalEl) totalEl.textContent = packages.length;

    // Active Packages
    if (activeEl) {
        const activeCount = packages.filter(
            p => p.status?.toLowerCase() === 'active'
        ).length;
        activeEl.textContent = activeCount;
    }

    // ⭐ Create completedPackages array ONCE
    const completedPackages = packages.filter(
        p => p.status?.toLowerCase() === 'completed'
    );

    // Completed Packages Count
    if (completedEl) {
        completedEl.textContent = completedPackages.length;
    }

    // Total Value
    if (valueEl) {
        const totalSum = packages.reduce(
            (sum, p) => sum + (parseFloat(p.totalValue) || 0),
            0
        );
        valueEl.textContent = `₹${totalSum.toLocaleString('en-IN')}`;
    }

    // Amount Received (value of completed packages)
    if (receivedEl) {
        const receivedSum = completedPackages.reduce(
            (sum, p) => sum + (parseFloat(p.totalValue) || 0),
            0
        );
        receivedEl.textContent = `₹${receivedSum.toLocaleString('en-IN')}`;
    }
}


// Injects necessary PR-specific styles directly into the document
function injectPRStyles() {
    if (document.getElementById('pr-custom-styles')) return;
    const style = document.createElement('style');
    style.id = 'pr-custom-styles';
    style.textContent = `
        .status-filter {
            transition: all 0.2s ease;
            border: 1px solid #e5e7eb;
            padding: 0.5rem 1.25rem;
            border-radius: 9999px;
            font-size: 0.875rem;
            font-weight: 500;
            color: #6b7280;
            background: white;
        }
        .status-filter:hover { background: #f9fafb; border-color: #d1d5db; }
        .status-filter.active { background: #2563eb !important; color: white !important; border-color: #2563eb; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease forwards; }
    `;
    document.head.appendChild(style);
}