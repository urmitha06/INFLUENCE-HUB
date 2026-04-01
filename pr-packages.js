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

    // if (!isPRActive()) return;   // ⭐ IMPORTANT

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/packages?email=${currentUser.email}`
        );
        currentPackages = await response.json();
        renderPackages();
        updateDropdownStats(currentPackages);

        if (typeof generateRevenueChart === "function") {
        generateRevenueChart();
    }
    } catch (error) {
        console.error("Fetch error:", error);
    }
}


async function renderPackages() {
    const packagesGrid = document.getElementById('prPackagesGrid');
    const emptyState = document.getElementById('emptyPackagesState');

    if (!packagesGrid) return;

    const today = new Date();

    // 🔥 AUTO UPDATE COMPLETED STATUS + SAVE TO DB
    for (const pkg of currentPackages) {

        if (pkg.endDate) {
            const end = new Date(pkg.endDate);

            if (end < today && pkg.status.toLowerCase() !== "completed") {

                pkg.status = "completed";

                // 🔥 Update backend
                await fetch('http://localhost:5000/api/packages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(pkg)
                });
            }
        }
    }

    packagesGrid.innerHTML = '';

    const filtered = activeFilter === 'all'
        ? currentPackages
        : currentPackages.filter(pkg =>
            pkg.status.toLowerCase() === activeFilter.toLowerCase()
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
   if (saveBtn) saveBtn.addEventListener('click', savePRPackage);


    if (addBtn) addBtn.addEventListener('click', () => openPackageModal(null));
    if (addFirstBtn) addFirstBtn.addEventListener('click', () => openPackageModal(null));

    // 3. ATTACH CLOSE EVENTS
    if (closeBtn) closeBtn.addEventListener('click', () => {
        document.getElementById('prPackageModal').classList.add('hidden');
    });
    if (cancelBtn) cancelBtn.addEventListener('click', () => {
        document.getElementById('prPackageModal').classList.add('hidden');
    });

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
    document.querySelectorAll('.deliverable-item').forEach(item => {
        const name = item.querySelector('input[type="text"]').value;
        const dueDate = item.querySelector('input[type="date"]').value;
        const status = item.querySelector('select').value;
        if (name) deliverables.push({ name, dueDate, status });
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

    await loadPRPackages();
closePackageModal();

const savedSection = localStorage.getItem('activeSection');

if (savedSection) {
    document.querySelector(`[data-section="${savedSection}"]`)?.click();
}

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
        </div>
    `;
    return card;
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

function addDeliverableField(data = null) {
    const container = document.getElementById('deliverablesContainer');
    const div = document.createElement('div');
    div.className = 'deliverable-item flex gap-2 mb-3 animate-fadeIn';
    div.innerHTML = `
        <input type="text" placeholder="e.g. 1x Reel" value="${data ? data.name : ''}" class="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
        <input type="date" value="${data ? data.dueDate : ''}" class="border border-gray-300 rounded-lg px-2 py-2 text-sm outline-none">
        <select class="border border-gray-300 rounded-lg px-2 py-2 text-sm outline-none bg-gray-50">
            <option value="pending" ${data?.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="completed" ${data?.status === 'completed' ? 'selected' : ''}>Done</option>
        </select>
        <button type="button" onclick="this.parentElement.remove()" class="text-red-400 hover:text-red-600 px-1 transition-colors">
            <i class="fas fa-times-circle"></i>
        </button>
    `;
    container.appendChild(div);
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