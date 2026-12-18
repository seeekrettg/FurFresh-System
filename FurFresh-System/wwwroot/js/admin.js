function toLocalDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getTodayDateKey() {
    return toLocalDateKey(new Date());
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

const state = {
    activeTab: 'dashboard',
    searchQuery: '',
    bookingsFilter: 'All',
    bookingsDateFilter: 'All Dates',
    calendarView: 'Month',
    calendarDate: getTodayDateKey(),
    bookingStep: 1,
    bookingSpecies: 'Dog',
    selectedPackageId: null,
    bookingCalendarDate: getTodayDateKey(),
    calendarGroomer: 'All Groomers',
    selectedCustomerId: null,
    servicesCategory: 'All',
    activeReceiptBookingId: null,
    activeRemarksBookingId: null,
    activeGroomerRemovalIndex: null,
    groomers: [],
    bookings: [],
    customers: [],
    services: [
        {
            id: 'SRV-01',
            name: 'Dog Essential Care',
            category: 'Dog Grooming',
            description: 'Full bath, blow dry, coat brushing, nail clipping, and ear cleaning.',
            duration: 90,
            prices: { Small: 425, Medium: 550, Large: 720, 'X-Large': 935, 'XX-Large': 1105 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-02',
            name: 'Dog Complete Care',
            category: 'Dog Grooming',
            description: 'Essential care plus paw pad trim, cologne, and basic trim.',
            duration: 120,
            prices: { Small: 550, Medium: 680, Large: 890, 'X-Large': 1150, 'XX-Large': 1360 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-03',
            name: 'Dog Deluxe Care',
            category: 'Dog Grooming',
            description: 'Complete care plus special cut, nail filing, teeth brushing, tear stain wipe, and priority handling.',
            duration: 150,
            prices: { Small: 720, Medium: 890, Large: 1150, 'X-Large': 1400, 'XX-Large': 1615 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-04',
            name: 'Cat Essential Care',
            category: 'Cat Grooming',
            description: 'Full bath, blow dry, coat brushing, nail clipping, and ear cleaning.',
            duration: 75,
            prices: { Small: 425, Medium: 550, Large: 640 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-05',
            name: 'Cat Complete Care',
            category: 'Cat Grooming',
            description: 'Essential care plus paw pad trim, cologne, and basic trim.',
            duration: 90,
            prices: { Small: 550, Medium: 680, Large: 810 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-06',
            name: 'Cat Deluxe Care',
            category: 'Cat Grooming',
            description: 'Complete care plus special cut, nail filing, teeth brushing, tear stain wipe, and priority handling.',
            duration: 120,
            prices: { Small: 720, Medium: 890, Large: 1020 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-07',
            name: 'Dematting',
            category: 'Other Services',
            description: 'Mat removal treatment based on pet size.',
            duration: 30,
            prices: { Small: 200, Medium: 300, Large: 400, 'X-Large': 550, 'XX-Large': 750 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-08',
            name: 'Deshedding',
            category: 'Other Services',
            description: 'Undercoat reduction treatment based on pet size.',
            duration: 30,
            prices: { Small: 150, Medium: 200, Large: 300, 'X-Large': 450, 'XX-Large': 650 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-09',
            name: 'Teeth Brushing',
            category: 'Other Services',
            description: 'Dental brushing service.',
            duration: 15,
            prices: { Small: 150, Medium: 150, Large: 150, 'X-Large': 150, 'XX-Large': 150 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-10',
            name: 'Nail Filing',
            category: 'Other Services',
            description: 'Smooth and shape pet nails.',
            duration: 15,
            prices: { Small: 150, Medium: 150, Large: 150, 'X-Large': 150, 'XX-Large': 150 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-11',
            name: 'Medicated Bath',
            category: 'Other Services',
            description: 'Special medicated bath treatment.',
            duration: 30,
            prices: { Small: 250, Medium: 250, Large: 250, 'X-Large': 250, 'XX-Large': 250 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-12',
            name: 'Tear Stain Wipe',
            category: 'Other Services',
            description: 'Gentle tear stain cleaning.',
            duration: 10,
            prices: { Small: 100, Medium: 100, Large: 100, 'X-Large': 100, 'XX-Large': 100 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-13',
            name: 'Whitening Shampoo',
            category: 'Other Services',
            description: 'Coat brightening shampoo treatment.',
            duration: 20,
            prices: { Small: 150, Medium: 150, Large: 150, 'X-Large': 150, 'XX-Large': 150 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        },
        {
            id: 'SRV-15',
            name: 'Anal Gland',
            category: 'Other Services',
            description: 'Anal gland service.',
            duration: 15,
            prices: { Small: 200, Medium: 200, Large: 200, 'X-Large': 200, 'XX-Large': 200 },
            depositRule: '50% deposit to reserve the slot',
            active: true,
            bookingsCount: 0
        }
    ],
    activityLog: []
};

// DATABASE CONNECTION
let dashboardRequest = 0;
let groomerRecords = [];
let savingGroomer = false;
const syncLabel = document.getElementById('dashboardSync');
function canRefresh() {
    return !document.hidden && !savingGroomer &&
        !document.querySelector('dialog[open], [id$="Modal"].position-fixed:not(.d-none), .groomer-row input:not([readonly])') &&
        !document.getElementById('newGroomerName')?.value;
}

async function loadDashboardData(background = false) {
    const request = ++dashboardRequest;
    try {
        const response = await fetch('/Admin/GetDashboardData', {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Unable to retrieve dashboard data.');
        }

        const data = await response.json();
        if (request !== dashboardRequest || (background && !canRefresh())) return;
        const localBookings = state.bookings.filter(b => b.localOnly);
        const localCustomers = state.customers.filter(c => c.localOnly);
        groomerRecords = data.groomers;
        state.groomers = groomerRecords.map(g => g.name);
        if (!state.groomers.includes(state.calendarGroomer)) state.calendarGroomer = 'All Groomers';

        state.bookings = data.bookings.map(b => ({
            ...b,
            ownerId: b.customerId,
            groomer: 'Unassigned',

            depositStatus: b.paymentVerified
                ? 'Verified'
                : b.status === 'Pending'
                    ? 'Unverified'
                    : 'Not Verified',

            depositAmount: Number.isFinite(b.totalAmount) ? Math.min(150, b.totalAmount) : null,
            depositPaid: 0,
            balancePaid: 0
        }));

        state.customers = data.customers.map(c => ({
            ...c,
            pets: c.pets.map(p => ({
                ...p,
                age: 'Not recorded',
                weight: p.size,
                temperament: 'Not recorded',
                allergies: p.notes || 'No grooming notes',
                vaccines: 'Not recorded'
            }))
        }));

        state.services = data.services.map(s => ({
            ...s,

            category: s.serviceType === 'AddOn'
                ? 'Other Services'
                : s.petType + ' Grooming',

            description: '',
            duration: 0,
            depositRule: 'Deposit required',

            prices: {
                ...s.prices,
                'X-Large': s.prices.XL,
                'XX-Large': s.prices.XXL
            },

            bookingsCount: state.bookings.filter(
                b => b.service === s.name
            ).length
        }));

        state.bookings.unshift(...localBookings);
        state.customers.push(...localCustomers);
        for (const owner of state.customers.filter(c => !c.localOnly)) {
            const extraPets = localBookings.filter(b => b.ownerId === owner.id && b.localPet);
            for (const b of extraPets) {
                if (!owner.pets.some(p => p.name === b.localPet.name)) owner.pets.push(b.localPet);
            }
        }

        renderActiveTab();
        syncLabel.textContent = 'Updated ' + new Date().toLocaleTimeString();
        refreshPending = false;

    } catch (error) {
        if (request !== dashboardRequest) return;
        console.error(error);
        syncLabel.textContent = 'Update failed · retrying';
        refreshPending = true;
        if (background) return;

        document.getElementById('tabContent').textContent =
            'Unable to load database records. Please refresh the page.';
    }
}

// Browser storage is no longer used.
function persistState() { }

async function postAdminForm(url, values) {
    const token = document.querySelector(
        '#adminSecurityToken input[name="__RequestVerificationToken"]'
    );

    if (!token) {
        throw new Error('Security token not found.');
    }

    const body = new URLSearchParams();

    body.append('__RequestVerificationToken', token.value);

    Object.entries(values).forEach(([key, value]) => {
        body.append(key, String(value ?? ''));
    });

    const response = await fetch(url, {
        method: 'POST',
        body: body,
        redirect: 'follow'
    });

    if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(
            result?.message || 'Unable to save changes.'
        );
    }

    return response;
}

function getStatusBadgeClasses(status) {
    switch (status) {
        case 'Pending':
            return 'ff-bg-amber-100 ff-text-amber-800 ff-border-amber-200';

        case 'Confirmed':
            return 'ff-bg-blue-100 ff-text-blue ff-border-blue-200';

        case 'In Progress':
            return 'ff-bg-blue-100 ff-text-blue ff-border-blue-200';

        case 'Completed':
            return 'ff-bg-mint-verified ff-text-deep-green ff-border-emerald-200';

        case 'Cancelled':
            return 'ff-bg-rose-100 ff-text-rose-700 ff-border-rose-200';

        default:
            return 'ff-bg-slate-100 ff-text-slate-700 ff-border-slate-200';
    }
}

function getDepositBadgeHTML(status) {
    if (status === 'Verified') {
        return `<span class="d-inline-flex align-items-center ff-gap-4 ff-px-10 ff-py-2 ff-radius-999 ff-fs-12 ff-weight-semibold ff-bg-mint-verified ff-text-deep-green">✓ Verified</span>`;
    }
    if (status === 'Unverified') {
        return `<span class="d-inline-flex align-items-center ff-gap-4 ff-px-10 ff-py-2 ff-radius-999 ff-fs-12 ff-weight-semibold ff-bg-amber-100 ff-text-amber-800 ff-pulse"><span class="ff-fs-8">●</span> Unverified</span>`;
    }
    return `<span class="d-inline-flex align-items-center ff-gap-4 ff-px-10 ff-py-2 ff-radius-999 ff-fs-12 ff-weight-medium ff-bg-slate-100 ff-text-slate-600">No Deposit</span>`;
}

function getFilteredBookings() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.bookings.filter(b => {
        const matchesSearch = !q ||
            String(b.ownerName || '').toLowerCase().includes(q) ||
            String(b.petName || '').toLowerCase().includes(q) ||
            String(b.id || '').toLowerCase().includes(q) ||
            String(b.service || '').toLowerCase().includes(q);
        return matchesSearch;
    });
}

function updateSidebarBadges() {
    const unverifiedOrPending = state.bookings.filter(b => b.status === 'Pending' || b.depositStatus === 'Unverified').length;
    const badge = document.getElementById('sidebarPendingBadge');
    if (badge) {
        badge.textContent = unverifiedOrPending;
        badge.classList.toggle('d-none', unverifiedOrPending === 0);
    }
}

function renderActiveTab() {
    persistState();
    updateSidebarBadges();
    document.getElementById('currentDateLabel').textContent = new Date(`${getTodayDateKey()}T12:00:00`).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
    const container = document.getElementById('tabContent');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        const isTarget = btn.dataset.tab === state.activeTab;
        if (isTarget) {
            btn.className = 'nav-btn w-100 d-flex align-items-center justify-content-between ff-px-16 ff-py-12 ff-radius-12 ff-fs-14 ff-leading-20px ff-weight-semibold ff-transition-all ff-bg-active-mint ff-text-green';
        } else {
            btn.className = 'nav-btn w-100 d-flex align-items-center justify-content-between ff-px-16 ff-py-12 ff-radius-12 ff-fs-14 ff-leading-20px ff-weight-medium ff-text-muted ff-hover-bg-slate-50 ff-hover-text-ink ff-transition-all';
        }
    });

    if (state.activeTab === 'dashboard') {
        container.innerHTML = renderDashboardView();
    } else if (state.activeTab === 'bookings') {
        container.innerHTML = renderBookingsView();
    } else if (state.activeTab === 'calendar') {
        container.innerHTML = renderCalendarView();
    } else if (state.activeTab === 'customers') {
        container.innerHTML = renderCustomersView();
    } else if (state.activeTab === 'services') {
        container.innerHTML = renderServicesView();
    }
}

function getMonthlyPopularServices() {
    const currentMonth = getTodayDateKey().slice(0, 7);
    const services = state.services
        .filter(service => service.category === 'Dog Grooming' || service.category === 'Cat Grooming')
        .map(service => ({
            service,
            bookingCount: state.bookings.filter(booking =>
                typeof booking.date === 'string' &&
                booking.date.slice(0, 7) === currentMonth &&
                typeof booking.service === 'string' &&
                (booking.service === service.name || booking.service.startsWith(`${service.name} + `))
            ).length
        }))
        .filter(item => item.bookingCount > 0)
        .sort((a, b) => b.bookingCount - a.bookingCount || a.service.name.localeCompare(b.service.name));
    const totalBookings = services.reduce((sum, item) => sum + item.bookingCount, 0);
    if (!totalBookings) return [];

    const shares = services.map(item => Math.floor(item.bookingCount * 100 / totalBookings));
    const remainderOrder = services
        .map((item, index) => ({
            index,
            remainder: (item.bookingCount * 100) % totalBookings
        }))
        .sort((a, b) => b.remainder - a.remainder);
    const remainingPercent = 100 - shares.reduce((sum, share) => sum + share, 0);
    for (let index = 0; index < remainingPercent; index++) {
        shares[remainderOrder[index].index] += 1;
    }

    return services.map((item, index) => ({
        ...item,
        bookingPercent: shares[index]
    }));
}

function renderDashboardView() {
    const todayBookings = getFilteredBookings().filter(b => b.date === getTodayDateKey());
    const unverifiedBookings = state.bookings.filter(b => b.depositStatus === 'Unverified');
    const confirmedCount = todayBookings.filter(b => b.status === 'Confirmed').length;
    const completedCount = todayBookings.filter(b => b.status === 'Completed').length;
    const pendingCount = todayBookings.filter(b => b.status === 'Pending').length;
    const estRevenue = todayBookings.reduce((sum, b) => sum + (b.status !== 'Cancelled' ? getBookingTotalAmount(b) : 0), 0);
    const verifiedToday = todayBookings.filter(b => b.paymentVerified && b.status !== 'Cancelled').length;
    const popularServices = getMonthlyPopularServices();

    return `
        <div class="ff-space-y-20 fade-in">
          <div class="d-grid ff-grid-cols-1 ff-lg-grid-cols-2 ff-gap-20">
            <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs d-flex flex-column justify-content-between">
              <div class="d-flex align-items-start justify-content-between ff-gap-8">
                <div>
                  <span class="ff-fs-11 ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-primary">Today's Operations</span>
                  <h2 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink ff-mt-2">Today's Schedule Snapshot</h2>
                </div>
                <button onclick="switchTab('calendar')" class="ff-fs-12 ff-weight-semibold ff-text-primary ff-hover-underline">Open Calendar →</button>
              </div>

              <div class="d-grid ff-grid-cols-2 ff-sm-grid-cols-4 ff-gap-10 ff-my-16">
                <div class="ff-bg-surface-mint-a70 ff-radius-12 ff-p-12 ff-border ff-border-line-a80">
                  <p class="ff-fs-11 ff-text-muted ff-weight-medium">Total Bookings</p>
                  <p class="ff-fs-26 ff-leading-34px ff-weight-bold ff-tracking-0p01em ff-text-ink ff-tabular-nums ff-mt-2">${todayBookings.length}</p>
                  <p class="ff-fs-11 ff-text-muted ff-mt-2">${confirmedCount} confirmed</p>
                </div>
                <div class="ff-bg-amber-50-a80 ff-radius-12 ff-p-12 ff-border ff-border-amber-100">
                  <p class="ff-fs-11 ff-text-amber-800 ff-weight-medium">Pending</p>
                  <p class="ff-fs-26 ff-leading-34px ff-weight-bold ff-tracking-0p01em ff-text-amber-900 ff-tabular-nums ff-mt-2">${pendingCount}</p>
                  <p class="ff-fs-11 ff-text-amber-700 ff-mt-2">Needs action</p>
                </div>
                <div class="ff-bg-mint-strong-a80 ff-radius-12 ff-p-12 ff-border ff-border-emerald-100">
                  <p class="ff-fs-11 ff-text-success-green ff-weight-medium">Completed</p>
                  <p class="ff-fs-26 ff-leading-34px ff-weight-bold ff-tracking-0p01em ff-text-success-green ff-tabular-nums ff-mt-2">${completedCount}</p>
                  <p class="ff-fs-11 ff-text-success-green ff-mt-2">Done today</p>
                </div>
                <div class="ff-bg-slate-50 ff-radius-12 ff-p-12 ff-border ff-border-line">
                  <p class="ff-fs-11 ff-text-muted ff-weight-medium">Est. Revenue</p>
                  <p class="ff-fs-22 ff-leading-34px ff-weight-bold ff-tracking-0p01em ff-text-primary ff-tabular-nums ff-mt-2">₱${estRevenue.toLocaleString()}</p>
                  <p class="ff-fs-11 ff-text-muted ff-mt-2">Booked service totals</p>
                </div>
              </div>

              <div class="d-flex flex-wrap align-items-center justify-content-between ff-gap-8 ff-radius-12 ff-bg-slate-50 ff-px-12 ff-py-8 ff-fs-11 ff-text-muted ff-mb-12">
                <span>Today’s appointments with verified deposits</span>
                <strong class="ff-text-ink">${verifiedToday}</strong>
              </div>

              <div class="d-flex align-items-center justify-content-between ff-fs-12 ff-text-muted ff-pt-10 ff-border-top ff-border-line">
                <span>Active Groomers: <strong class="ff-text-ink ff-weight-semibold">${state.groomers.length ? state.groomers.map(escapeHTML).join(', ') : 'No groomers added yet.'}</strong></span>
                <span class="d-flex align-items-center ff-gap-8 ff-text-green ff-weight-semibold"><span class="ff-w-8px ff-h-8px ff-radius-999 ff-bg-green-dot"></span>Database records</span>
              </div>
            </div>

            <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs d-flex flex-column justify-content-between">
              <div class="d-flex align-items-start justify-content-between ff-gap-8">
                <div>
                  <span class="ff-fs-11 ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-amber-700">Payment Verification Queue</span>
                  <h2 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink ff-mt-2">Pending Deposit Verifications (${unverifiedBookings.length})</h2>
                </div>
                <button onclick="switchTab('bookings')" class="ff-fs-12 ff-weight-semibold ff-text-primary ff-hover-underline">Manage All →</button>
              </div>

              <div class="ff-space-y-10 ff-my-12">
                ${unverifiedBookings.length === 0 ? `
                  <div class="ff-bg-mint-a70 ff-radius-12 ff-p-16 text-center ff-fs-14 ff-text-green ff-weight-medium">
                    No pending deposit verifications.
                  </div>
                ` : unverifiedBookings.slice(0, 2).map(b => `
                  <div class="d-flex align-items-center justify-content-between ff-gap-12 ff-bg-amber-50-a70 ff-border ff-border-amber-200-a80 ff-radius-12 ff-px-14 ff-py-10">
                    <div class="ff-min-w-0px">
                      <p class="ff-fs-14 ff-weight-semibold ff-text-ink text-truncate">${escapeHTML(b.petName)} <span class="ff-weight-normal ff-text-muted">(${escapeHTML(b.ownerName)})</span></p>
                      <p class="ff-fs-12 ff-text-muted ff-tabular-nums">${escapeHTML(b.date)} · ${escapeHTML(b.time)} · Ref #${escapeHTML(String(b.receiptRef || '').slice(0, 4))}…</p>
                    </div>
                    <button onclick="openReceiptModal('${b.id}')" class="flex-shrink-0 ff-bg-white ff-hover-bg-amber-100 ff-text-amber-900 ff-border ff-border-amber-300 ff-weight-semibold ff-fs-12 ff-px-14 ff-py-6 ff-radius-999 ff-shadow-xs ff-transition-colors">
                      Verify Receipt
                    </button>
                  </div>
                `).join('')}
              </div>

              <div class="d-flex align-items-center justify-content-between ff-fs-12 ff-text-muted ff-pt-10 ff-border-top ff-border-line">
                <span>Includes pending bookings for all dates.</span>
              </div>
            </div>
          </div>

          <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
            <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between ff-gap-8 ff-pb-16 ff-border-bottom ff-border-line">
              <div>
                <h2 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink">Live Appointment Queue</h2>
                <p class="ff-fs-13 ff-text-muted">Update booking statuses inline or record remarks locally in this browser session.</p>
              </div>
              <button onclick="switchTab('bookings')" class="align-self-start align-self-sm-auto ff-px-16 ff-py-6 ff-radius-999 ff-bg-slate-100 ff-hover-bg-slate-200 ff-text-ink ff-fs-12 ff-weight-semibold">
                Full Bookings Table
              </button>
            </div>

            <div class="ff-overflow-x-auto ff-mt-12">
              <table class="w-100 text-start ff-border-collapse ff-min-w-720px">
                <thead>
                  <tr class="ff-fs-11 ff-leading-16px ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-muted ff-border-bottom ff-border-line">
                    <th class="ff-py-12 ff-px-12">Time & ID</th>
                    <th class="ff-py-12 ff-px-12">Owner & Pet</th>
                    <th class="ff-py-12 ff-px-12">Service</th>
                    <th class="ff-py-12 ff-px-12">Deposit</th>
                    <th class="ff-py-12 ff-px-12">Booking Status</th>
                    <th class="ff-py-12 ff-px-12 text-end">Remarks</th>
                  </tr>
                </thead>
                <tbody class="ff-divide-y ff-divide-line ff-fs-14 ff-leading-20px">
                  ${todayBookings.length === 0 ? `
                    <tr>
                      <td colspan="6" class="ff-py-32 text-center ff-text-muted ff-fs-14">No appointments today.</td>
                    </tr>
                  ` : todayBookings.map(b => `
                    <tr class="ff-hover-bg-slate-50-a80 ff-transition-colors">
                      <td class="ff-py-14 ff-px-12 text-nowrap ff-tabular-nums">
                        <span class="ff-weight-semibold ff-text-ink d-block">${escapeHTML(b.time)}</span>
                        <span class="ff-fs-12 ff-text-muted">${escapeHTML(b.id)}</span>
                      </td>
                      <td class="ff-py-14 ff-px-12">
                        <p class="ff-weight-semibold ff-text-ink">${escapeHTML(b.petName)} <span class="ff-fs-12 ff-weight-normal ff-text-muted">• ${escapeHTML(b.breed)}</span></p>
                        <p class="ff-fs-13 ff-text-muted">${escapeHTML(b.ownerName)}</p>
                      </td>
                      <td class="ff-py-14 ff-px-12">
                        <span class="ff-weight-medium ff-text-ink d-block">${escapeHTML(b.service)}</span>
                        <span class="ff-fs-12 ff-text-muted">${escapeHTML(b.groomer)}</span>
                      </td>
                      <td class="ff-py-14 ff-px-12 text-nowrap">
                        <button onclick="openReceiptModal('${b.id}')" class="ff-hover-opacity-80 ff-transition-opacity" title="Click to view deposit receipt">
                          ${getDepositBadgeHTML(b.depositStatus)}
                        </button>
                      </td>
                      <td class="ff-py-14 ff-px-12 text-nowrap">
                        <select
                          onchange="changeBookingStatus('${b.id}', this.value)"
                          class="ff-fs-12 ff-weight-medium ff-px-12 ff-py-6 ff-radius-999 ff-border ff-outline-none ff-cursor-pointer ${getStatusBadgeClasses(b.status)}"
                        >
                          <option value="Pending" ${b.status === 'Pending' ? 'selected' : ''}>Pending</option>
                          <option value="Confirmed" ${b.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                            <option value="In Progress" ${b.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Completed" ${b.status === 'Completed' ? 'selected' : ''}>Completed</option>
                        </select>
                      </td>
                      <td class="ff-py-14 ff-px-12 text-end">
                        <button onclick="openRemarksModal('${b.id}')" class="d-inline-flex align-items-center ff-gap-6 ff-px-14 ff-py-6 ff-radius-999 ff-bg-surface-mint ff-hover-bg-line ff-text-primary ff-fs-12 ff-weight-semibold ff-transition-colors">
                          <span>✎</span> Remarks
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="d-grid ff-grid-cols-1 ff-lg-grid-cols-12 ff-gap-20">
            <div class="ff-lg-col-span-8 ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
              <div class="d-flex align-items-center justify-content-between ff-mb-16">
                <div>
                  <h3 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink">Popular Services</h3>
                  <p class="ff-fs-13 ff-text-muted">Share of this month’s grooming-package bookings</p>
                </div>
                <button onclick="switchTab('services')" class="ff-fs-12 ff-weight-semibold ff-text-primary ff-hover-underline">Edit Catalog →</button>
              </div>

              <div class="ff-space-y-16">
                ${popularServices.length ? popularServices.map(({ service: srv, bookingCount, bookingPercent }) => {
        const pct = bookingPercent;
        return `
                    <div>
                      <div class="d-flex align-items-center justify-content-between ff-fs-13 ff-mb-6">
                        <span class="ff-weight-semibold ff-text-ink">${escapeHTML(srv.name)}</span>
                        <span class="ff-text-muted ff-weight-medium ff-tabular-nums">${bookingCount} ${bookingCount === 1 ? 'booking' : 'bookings'} (${pct}%) • from ₱${(srv.prices.Small ?? 0).toLocaleString() }</span>
                      </div>
                      <div class="w-100 ff-h-10px ff-bg-slate-100 ff-radius-999 overflow-hidden">
                        <div class="h-100 ff-bg-primary ff-radius-999 ff-transition-all ff-duration-500" style="width: ${pct}%"></div>
                      </div>
                    </div>
                  `;
    }).join('') : `<p class="ff-fs-14 ff-text-muted">No grooming package bookings this month.</p>`}
              </div>
            </div>

            <div class="ff-lg-col-span-4 ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
              <div class="d-flex align-items-center justify-content-between ff-mb-16">
                <div>
                  <h3 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink">Recent Activity</h3>
                  <p class="ff-fs-13 ff-text-muted">Local status & deposit log</p>
                </div>
                <span class="ff-w-10px ff-h-10px ff-radius-999 ff-bg-green"></span>
              </div>

              <div class="ff-space-y-14">
                ${state.activityLog.length === 0 ? `
                  <p class="ff-fs-13 ff-text-muted">No recent activity.</p>
                ` : state.activityLog.slice(0, 4).map(item => `
                  <div class="d-flex align-items-start ff-gap-10 ff-fs-13">
                    <span class="ff-mt-6 ff-w-8px ff-h-8px ff-radius-999 flex-shrink-0 ${item.type === 'verified' ? 'ff-bg-success-green' :
            item.type === 'deposit' ? 'ff-bg-amber-500' : 'ff-bg-deep-blue'
        }"></span>
                    <div class="ff-flex-fill">
                      <p class="ff-text-ink ff-leading-snug">${escapeHTML(item.text)}</p>
                      <span class="ff-fs-11 ff-text-muted ff-tabular-nums">${escapeHTML(item.time)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          <section class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs d-flex flex-wrap align-items-center justify-content-between ff-gap-12">
            <div>
              <h2 class="ff-fs-18 ff-weight-bold">Account Management</h2>
              <p class="ff-fs-13 ff-text-muted ff-mt-4">Create an admin account for a team member.</p>
            </div>
            <button type="button" aria-haspopup="dialog" onclick="document.getElementById('accountDialog').showModal()"
                    class="d-flex align-items-center ff-gap-8 ff-radius-999 ff-px-16 ff-py-12 ff-bg-primary ff-hover-bg-blue-hover ff-text-white ff-weight-semibold ff-fs-14">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="9" cy="7" r="4"/><path d="M2 21a7 7 0 0114 0M19 8v6m-3-3h6"/>
              </svg>
              Create Account
            </button>
          </section>
        </div>
      `;
}

function renderBookingsView() {
    const statuses = [
        'All',
        'Pending',
        'Confirmed',
        'In Progress',
        'Completed',
        'Cancelled'
    ];
    const baseList = getFilteredBookings().filter(b =>
        !state.historyPet || b.petId === state.historyPet.id);
    const today = getTodayDateKey();
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartKey = toLocalDateKey(weekStart);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const weekEndKey = toLocalDateKey(weekEnd);

    const filtered = baseList.filter(b => {
        const matchStatus = state.bookingsFilter === 'All' || b.status === state.bookingsFilter;
        const matchDate = state.bookingsDateFilter === 'All Dates' ||
            (state.bookingsDateFilter === 'Today' && b.date === today) ||
            (state.bookingsDateFilter === 'This Week' && b.date >= weekStartKey && b.date <= weekEndKey);
        return matchStatus && matchDate;
    });

    const emptyMessage = state.bookings.length === 0
        ? 'No bookings yet.'
        : 'No bookings match the current filter or search query.';

    return `
        <div class="ff-space-y-20 fade-in">
          ${state.historyPet ? `<div class="owner-actions">
            <strong>Booking history · ${escapeHTML(state.historyPet.name)}</strong>
            <button type="button" onclick="switchTab('bookings')">Show all bookings</button>
            <button type="button" onclick="switchTab('customers')">Back to customers</button>
          </div>` : ''}
          <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-16 ff-sm-p-20 ff-shadow-xs d-flex flex-column flex-md-row align-items-md-center justify-content-between ff-gap-16">
            <div class="d-flex flex-wrap align-items-center ff-gap-8">
              ${statuses.map(st => {
        const count = st === 'All' ? baseList.length : baseList.filter(x => x.status === st).length;
        const active = state.bookingsFilter === st;
        return `
                  <button
                    onclick="setBookingsFilter('${st}')"
                    class="ff-px-16 ff-py-8 ff-radius-999 ff-fs-13 ff-weight-semibold ff-transition-all d-flex align-items-center ff-gap-6 ff-tabular-nums ${active
                ? 'ff-bg-primary ff-text-white ff-shadow-xs'
                : 'ff-bg-slate-100 ff-text-muted ff-hover-bg-slate-200 ff-hover-text-ink'
            }"
                  >
                    <span>${st}</span>
                    <span class="ff-px-6 ff-py-0p8 ff-radius-999 ff-fs-11 ${active ? 'ff-bg-white-a20 ff-text-white' : 'ff-bg-white ff-text-ink'}">${count}</span>
                  </button>
                `;
    }).join('')}
            </div>

            <div class="d-flex align-items-center ff-gap-8">
              <label class="ff-fs-12 ff-weight-semibold ff-text-muted">Schedule:</label>
              <select
                onchange="setBookingsDateFilter(this.value)"
                class="ff-bg-slate-50 ff-border ff-border-line ff-radius-999 ff-px-16 ff-py-8 ff-fs-12 ff-weight-semibold ff-text-ink ff-outline-none ff-focus-border-primary"
              >
                <option value="All Dates" ${state.bookingsDateFilter === 'All Dates' ? 'selected' : ''}>All Dates</option>
                <option value="Today" ${state.bookingsDateFilter === 'Today' ? 'selected' : ''}>Today</option>
                <option value="This Week" ${state.bookingsDateFilter === 'This Week' ? 'selected' : ''}>This Week</option>
              </select>
            </div>
          </div>

          <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
            <div class="d-flex align-items-center justify-content-between ff-pb-16 ff-border-bottom ff-border-line">
              <div>
                <h2 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink">Appointment & Deposit Verification Manager</h2>
                <p class="ff-fs-13 ff-text-muted">Verify uploaded deposit receipts, change appointment statuses, and record remarks locally.</p>
              </div>
              <span class="ff-fs-12 ff-weight-semibold ff-text-muted ff-tabular-nums">Showing ${filtered.length} bookings</span>
            </div>

            <div class="ff-overflow-x-auto ff-mt-12">
              <table class="w-100 text-start ff-border-collapse ff-min-w-920px">
                <thead>
                  <tr class="ff-fs-11 ff-leading-16px ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-muted ff-border-bottom ff-border-line">
                    <th class="ff-py-14 ff-px-12">Booking ID & Date/Time</th>
                    <th class="ff-py-14 ff-px-12">Owner & Pet Info</th>
                    <th class="ff-py-14 ff-px-12">Service Booked</th>
                    <th class="ff-py-14 ff-px-12">Deposit Verification</th>
                    <th class="ff-py-14 ff-px-12">Status</th>
                    <th class="ff-py-14 ff-px-12">Owner Remarks</th>
                    <th class="ff-py-14 ff-px-12 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody class="ff-divide-y ff-divide-line ff-fs-14 ff-leading-20px">
                  ${filtered.length === 0 ? `
                    <tr>
                      <td colspan="7" class="ff-py-40 text-center ff-text-muted ff-fs-14">${emptyMessage}</td>
                    </tr>
                  ` : filtered.map(b => `
                    <tr class="ff-hover-bg-slate-50-a80 ff-transition-colors">
                      <td class="ff-py-14 ff-px-12 text-nowrap ff-tabular-nums">
                        <span class="ff-fs-12 ff-weight-bold ff-text-primary d-block">${escapeHTML(b.id)}</span>
                        <span class="ff-weight-semibold ff-text-ink ff-fs-12">${escapeHTML(b.date)}</span>
                        <span class="ff-fs-12 ff-text-muted d-block">${escapeHTML(b.time)}</span>
                      </td>
                      <td class="ff-py-14 ff-px-12">
                        <p class="ff-weight-semibold ff-text-ink">${escapeHTML(b.petName)} <span class="ff-fs-12 ff-weight-normal ff-text-muted">(${escapeHTML(b.breed)} • ${escapeHTML(b.size)})</span></p>
                        <p class="ff-fs-12 ff-text-muted ff-tabular-nums">${escapeHTML(b.ownerName)} • <span>${escapeHTML(b.phone)}</span></p>
                      </td>
                      <td class="ff-py-14 ff-px-12">
                        <p class="ff-weight-semibold ff-text-ink ff-fs-13">${escapeHTML(b.service)}</p>
                        <p class="ff-fs-12 ff-text-muted">${escapeHTML(b.groomer)}</p>
                      </td>
                      <td class="ff-py-14 ff-px-12 text-nowrap ff-tabular-nums">
                        <div class="d-flex flex-column align-items-start ff-gap-4">
                          ${getDepositBadgeHTML(b.depositStatus)}
                            <span class="ff-fs-11 ff-text-slate-600">Payment amount: Not recorded</span>                         <span class="ff-fs-11 ff-text-slate-600"> Payment amount: Not recorded</span>
                          <button onclick="openReceiptModal('${b.id}')" class="ff-fs-12 ff-weight-semibold ff-text-primary ff-hover-underline">
                            View Receipt 
                          </button>
                        </div>
                      </td>
                      <td class="ff-py-14 ff-px-12 text-nowrap">
                        <select
                          onchange="changeBookingStatus('${b.id}', this.value)"
                          class="ff-fs-12 ff-weight-medium ff-px-12 ff-py-6 ff-radius-999 ff-border ff-outline-none ff-cursor-pointer ${getStatusBadgeClasses(b.status)}"
                        >
                          <option value="Pending" ${b.status === 'Pending' ? 'selected' : ''}>Pending</option>
                          <option value="Confirmed" ${b.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                          <option value="In Progress" ${b.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                          <option value="Completed" ${b.status === 'Completed' ? 'selected' : ''}>Completed</option>
                          <option value="Cancelled" ${b.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                      </td>
                      <td class="ff-py-14 ff-px-12 ff-max-w-220px">
                        <p class="ff-fs-13 ff-text-muted ff-line-clamp-2" title="${escapeHTML(b.remarks || '')}">${escapeHTML(b.remarks || '—')}</p>
                      </td>
                      <td class="ff-py-14 ff-px-12 text-end text-nowrap">
                        <button onclick="openRemarksModal('${b.id}')" class="ff-px-14 ff-py-6 ff-radius-999 ff-bg-mint ff-hover-bg-mint-soft ff-text-green ff-fs-12 ff-weight-semibold ff-transition-colors d-inline-flex align-items-center ff-gap-6">
                          <span>✎</span> Remarks
                          ${b.remarks ? '<span class="ff-w-6px ff-h-6px ff-radius-999 ff-bg-green"></span>' : ''}
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
}

function renderCalendarView() {
    const timeSlots = [
        '09:00 AM',
        '10:00 AM',
        '11:00 AM',
        '12:00 PM',
        '01:00 PM',
        '02:00 PM',
        '03:00 PM',
        '04:00 PM',
        '05:00 PM'
    ];    const groomers = [...new Set([
        ...state.groomers,
        ...state.bookings.map(booking => booking.groomer).filter(Boolean)
    ])];
    const targetDate = state.calendarDate || getTodayDateKey();
    const target = new Date(`${targetDate}T12:00:00`);
    const monthStart = new Date(target.getFullYear(), target.getMonth(), 1);
    const monthEnd = new Date(target.getFullYear(), target.getMonth() + 1, 0);
    const weekStart = new Date(target);
    weekStart.setDate(target.getDate() - target.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const toDateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const monthTitle = target.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const dateTitle = target.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const weekTitle = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    const visibleBookings = getFilteredBookings().filter(b => {
        const matchGroomer = state.calendarGroomer === 'All Groomers' || b.groomer === state.calendarGroomer;
        let matchDate = b.date === targetDate;
        if (state.calendarView === 'Week') {
            matchDate = b.date >= toDateKey(weekStart) && b.date <= toDateKey(weekEnd);
        } else if (state.calendarView === 'Month') {
            matchDate = b.date >= toDateKey(monthStart) && b.date <= toDateKey(monthEnd);
        }
        return matchGroomer && matchDate;
    });
    const activeGroomers = state.calendarGroomer === 'All Groomers'
        ? [...new Set([...state.groomers, ...visibleBookings.map(booking => booking.groomer).filter(Boolean)])]
        : [state.calendarGroomer];

    return `
        <div class="ff-space-y-20 fade-in">
          <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-16 ff-sm-p-20 ff-shadow-xs d-flex flex-column flex-sm-row align-items-sm-center justify-content-between ff-gap-16">
            <div class="d-flex flex-wrap align-items-center ff-gap-12">
              <div class="d-inline-flex ff-radius-999 ff-bg-slate-100 ff-p-4">
                <button onclick="setCalendarView('Month')" class="ff-px-16 ff-py-6 ff-radius-999 ff-fs-12 ff-weight-semibold ff-transition-all ${state.calendarView === 'Month' ? 'ff-bg-white ff-text-ink ff-shadow-xs' : 'ff-text-muted'}">Month</button>
                <button onclick="setCalendarView('Day')" class="ff-px-16 ff-py-6 ff-radius-999 ff-fs-12 ff-weight-semibold ff-transition-all ${state.calendarView === 'Day' ? 'ff-bg-white ff-text-ink ff-shadow-xs' : 'ff-text-muted'}">Day</button>
                <button onclick="setCalendarView('Week')" class="ff-px-16 ff-py-6 ff-radius-999 ff-fs-12 ff-weight-semibold ff-transition-all ${state.calendarView === 'Week' ? 'ff-bg-white ff-text-ink ff-shadow-xs' : 'ff-text-muted'}">Week</button>
              </div>
              <div class="d-inline-flex align-items-center ff-gap-8 ff-bg-slate-50 ff-border ff-border-line ff-radius-999 ff-px-14 ff-py-6 ff-fs-12 ff-weight-semibold ff-text-ink">
                <button onclick="navigateCalendar(-1)" class="ff-w-28px ff-h-28px ff-radius-999 ff-hover-bg-slate-200 ff-text-muted">&lt;</button>
                <button onclick="goToToday()" class="ff-px-8 ff-py-4 ff-radius-999 ff-hover-bg-slate-200 ff-text-primary">Today</button>
                <span class="ff-min-w-150px text-center">${state.calendarView === 'Month' ? monthTitle : state.calendarView === 'Week' ? weekTitle : dateTitle}</span>
                <button onclick="navigateCalendar(1)" class="ff-w-28px ff-h-28px ff-radius-999 ff-hover-bg-slate-200 ff-text-muted">&gt;</button>
              </div>
            </div>

            <div class="d-flex flex-wrap align-items-center ff-gap-12">
              <div class="d-none d-xl-flex align-items-center ff-gap-12 ff-fs-12 ff-weight-medium ff-text-muted ff-mr-8">
                <span class="d-flex align-items-center ff-gap-6"><i class="ff-w-10px ff-h-10px ff-radius-999 ff-bg-amber-400 d-inline-block"></i> Pending</span>
                <span class="d-flex align-items-center ff-gap-6"><i class="ff-w-10px ff-h-10px ff-radius-999 ff-bg-deep-blue d-inline-block"></i> Confirmed</span>
                <span class="d-flex align-items-center ff-gap-6"><i class="ff-w-10px ff-h-10px ff-radius-999 ff-bg-success-green d-inline-block"></i> Completed</span>
              </div>

              <select onchange="setCalendarGroomer(this.value)" class="ff-bg-slate-50 ff-border ff-border-line ff-radius-999 ff-px-16 ff-py-8 ff-fs-12 ff-weight-semibold ff-text-ink ff-outline-none">
                <option value="All Groomers" ${state.calendarGroomer === 'All Groomers' ? 'selected' : ''}>All Groomers</option>
                ${groomers.map(groomer => `<option value="${escapeHTML(groomer)}" ${state.calendarGroomer === groomer ? 'selected' : ''}>${escapeHTML(groomer)}</option>`).join('')}
              </select>
            </div>
          </div>

          ${state.calendarView === 'Month' ? `
            <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-shadow-xs ff-overflow-x-auto">
              <div class="ff-min-w-840px">
              <div class="d-grid ff-grid-cols-7 ff-border-bottom ff-border-line ff-bg-slate-50">
                ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `
                  <div class="ff-px-8 ff-py-12 text-center ff-fs-11 ff-weight-bold text-uppercase ff-tracking-wide ff-text-muted ff-border-end ff-last-border-end-0 ff-border-line">${day}</div>
                `).join('')}
              </div>
              <div class="d-grid ff-grid-cols-7">
                ${(() => {
                const gridStart = new Date(monthStart);
                gridStart.setDate(gridStart.getDate() - gridStart.getDay());
                return Array.from({ length: 42 }, (_, i) => {
                    const day = new Date(gridStart);
                    day.setDate(gridStart.getDate() + i);
                    const dayKey = toDateKey(day);
                    const dayBookings = getFilteredBookings().filter(b =>
                        b.date === dayKey &&
                        (state.calendarGroomer === 'All Groomers' || b.groomer === state.calendarGroomer)
                    );
                    const inMonth = day.getMonth() === target.getMonth();
                    const isSelected = dayKey === state.calendarDate;
                    return `
                      <div class="ff-min-h-145px ff-border-bottom ff-border-end ff-border-line ff-p-8 ${inMonth ? 'ff-bg-white' : 'ff-bg-slate-50-a70'}">
                        <button onclick="selectCalendarDate('${dayKey}')"
                          class="ff-w-28px ff-h-28px ff-radius-999 ff-fs-12 ff-weight-semibold ff-mb-4 ${isSelected ? 'ff-bg-primary ff-text-white' : inMonth ? 'ff-text-ink ff-hover-bg-slate-100' : 'ff-text-slate-400 ff-hover-bg-slate-100'}">
                          ${day.getDate()}
                        </button>
                        <div class="ff-space-y-4">
                          ${dayBookings.slice(0, 3).map(appt => `
                            <button onclick="openCalendarEventModal('${appt.id}')"
                              class="w-100 text-start text-truncate ff-px-8 ff-py-4 ff-radius-6 ff-fs-10 ff-weight-semibold ${appt.status === 'Completed' ? 'ff-bg-mint-strong ff-text-success-green' : appt.status === 'Confirmed' ? 'ff-bg-blue-50 ff-text-deep-blue' : appt.status === 'Pending' ? 'ff-bg-amber-50 ff-text-amber-800' : 'ff-bg-rose-50 ff-text-rose-700'}"
                              title="${escapeHTML(appt.time)} - ${escapeHTML(appt.petName)} - ${escapeHTML(appt.service)}">
                              ${escapeHTML(appt.time.replace(' ', ''))} ${escapeHTML(appt.petName)}
                            </button>
                          `).join('')}
                          ${dayBookings.length > 3 ? `<button onclick="selectCalendarDate('${dayKey}')" class="ff-fs-10 ff-weight-semibold ff-text-primary ff-px-4">+${dayBookings.length - 3} more</button>` : ''}
                          <button onclick="openNewBookingModal('09:00 AM', state.groomers[0] || '', '${dayKey}')" class="w-100 text-start ff-fs-10 ff-text-slate-400 ff-hover-text-primary ff-px-4 ff-py-2">+ Add</button>
                        </div>
                      </div>
                    `;
                }).join('');
            })()}
              </div>
            </div>
            </div>
          ` : state.calendarView === 'Day' ? `
            <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs ff-overflow-x-auto">
              ${activeGroomers.length === 0 ? `
                <div class="ff-py-32 text-center ff-space-y-8">
                  <p class="ff-fs-14 ff-text-muted">No groomers added yet.</p>
                  <p class="ff-fs-12 ff-text-muted">Add a groomer in the Services tab before scheduling appointments.</p>
                </div>
              ` : `
              <div class="ff-min-w-720px">
                <div class="d-grid ff-gap-12 ff-pb-12 ff-border-bottom ff-border-line ff-fs-11 ff-weight-semibold ff-text-muted text-uppercase ff-tracking-0p05em" style="grid-template-columns: 110px repeat(${activeGroomers.length}, minmax(0, 1fr));">
                  <div>Time Slot</div>
                  ${activeGroomers.map(g => `<div class="ff-px-8">${escapeHTML(g)}</div>`).join('')}
                </div>

                <div class="ff-divide-y ff-divide-line">
                  ${timeSlots.map(slot => `
                    <div class="d-grid ff-gap-12 ff-py-12 align-items-stretch" style="grid-template-columns: 110px repeat(${activeGroomers.length}, minmax(0, 1fr));">
                      <div class="d-flex align-items-center ff-fs-12 ff-weight-semibold ff-text-ink ff-tabular-nums">${slot}</div>
                      ${activeGroomers.map(g => {
                const appointmentsAtSlot = visibleBookings.filter(b => b.time === slot && b.groomer === g);
                const appt = appointmentsAtSlot.find(b => b.status !== 'Cancelled') || appointmentsAtSlot[0];
                const coveringAppointment = appt && appt.status !== 'Cancelled' ? null : getBookingCoveringTime(targetDate, slot, g);
                const groomerIdx = state.groomers.indexOf(g);
                const canAssign = groomerIdx !== -1;
                if (appt && appt.status !== 'Cancelled') {
                    const cardStyle =
                        appt.status === 'Completed' ? 'ff-bg-mint-strong ff-border-emerald-300 ff-border-start-4 ff-border-l-success-green ff-text-success-green' :
                            appt.status === 'Confirmed' ? 'ff-bg-blue-50 ff-border-blue-200 ff-border-start-4 ff-border-l-deep-blue ff-text-deep-blue' :
                                appt.status === 'Pending' ? 'ff-bg-amber-50 ff-border-amber-200 ff-border-start-4 ff-border-l-amber-500 ff-text-amber-900' :
                                    'ff-bg-rose-50 ff-border-rose-200 ff-border-start-4 ff-border-l-rose-500 ff-text-rose-800 ff-opacity-75';
                    return `
                            <div>
                              <button onclick="openCalendarEventModal('${appt.id}')" class="w-100 text-start ff-p-12 ff-radius-12 ff-border ${cardStyle} ff-hover-shadow-sm ff-transition-all ff-cursor-pointer">
                                <div class="d-flex align-items-center justify-content-between ff-gap-4">
                                  <span class="ff-weight-semibold ff-fs-12 text-truncate">${escapeHTML(appt.petName)} (${escapeHTML(appt.breed)})</span>
                                  <span class="ff-fs-10 ff-weight-semibold ff-px-8 ff-py-2 ff-radius-999 ff-bg-white-a80">${appt.status}</span>
                                </div>
                                <p class="ff-fs-12 ff-opacity-90 text-truncate ff-mt-2">${escapeHTML(appt.service)}</p>
                                <p class="ff-fs-11 ff-opacity-75 ff-mt-4">Owner: ${escapeHTML(appt.ownerName)}</p>
                              </button>
                            </div>
                          `;
                }
                if (coveringAppointment) {
                    const bookedUntil = getTimeMinutes(coveringAppointment.time) + getBookingDurationMinutes(coveringAppointment);
                    return `
                            <div>
                              <div class="w-100 h-100 ff-min-h-70px ff-radius-12 ff-border ff-border-slate-200 ff-bg-slate-50 ff-text-slate-500 ff-fs-12 d-flex align-items-center justify-content-center">
                                Unavailable until ${formatTimeFromMinutes(bookedUntil)}
                              </div>
                            </div>
                          `;
                }
                if (appt) {
                    return `
                            <div>
                              <button onclick="openCalendarEventModal('${appt.id}')" class="w-100 text-start ff-p-12 ff-radius-12 ff-border ff-bg-rose-50 ff-border-rose-200 ff-border-start-4 ff-border-l-rose-500 ff-text-rose-800 ff-opacity-75 ff-hover-shadow-sm ff-transition-all ff-cursor-pointer">
                                <div class="d-flex align-items-center justify-content-between ff-gap-4">
                                  <span class="ff-weight-semibold ff-fs-12 text-truncate">${escapeHTML(appt.petName)} (${escapeHTML(appt.breed)})</span>
                                  <span class="ff-fs-10 ff-weight-semibold ff-px-8 ff-py-2 ff-radius-999 ff-bg-white-a80">${appt.status}</span>
                                </div>
                                <p class="ff-fs-12 ff-opacity-90 text-truncate ff-mt-2">${escapeHTML(appt.service)}</p>
                                <p class="ff-fs-11 ff-opacity-75 ff-mt-4">Owner: ${escapeHTML(appt.ownerName)}</p>
                              </button>
                              ${canAssign ? `<button onclick="openNewBookingModal('${slot}', state.groomers[${groomerIdx}], '${targetDate}')" class="w-100 ff-mt-8 ff-min-h-38px ff-radius-12 ff-border ff-border-dashed ff-border-slate-300 ff-hover-border-primary ff-hover-bg-surface-mint-a60 ff-text-muted ff-hover-text-primary ff-fs-12 ff-weight-medium d-flex align-items-center justify-content-center ff-transition-all ff-cursor-pointer">+ Open Slot</button>` : ''}
                            </div>
                          `;
                }
                if (!canAssign) {
                    return `<div class="ff-min-h-70px ff-radius-12 ff-border ff-border-slate-200 ff-bg-slate-50 ff-text-slate-400 ff-fs-12 d-flex align-items-center justify-content-center">Removed</div>`;
                }
                return `
                          <div>
                            <button onclick="openNewBookingModal('${slot}', state.groomers[${groomerIdx}], '${targetDate}')" class="w-100 h-100 ff-min-h-70px ff-radius-12 ff-border ff-border-dashed ff-border-slate-300 ff-hover-border-primary ff-hover-bg-surface-mint-a60 ff-text-muted ff-hover-text-primary ff-fs-12 ff-weight-medium d-flex align-items-center justify-content-center ff-transition-all ff-cursor-pointer">
                              + Open Slot
                            </button>
                          </div>
                        `;
            }).join('')}
                    </div>
                  `).join('')}
                </div>
              </div>
              `}
            </div>
          ` : `
            <div class="d-grid ff-grid-cols-1 ff-md-grid-cols-2 ff-lg-grid-cols-3 ff-gap-16">
              ${Array.from({ length: 7 }, (_, idx) => {
                const day = new Date(weekStart);
                day.setDate(weekStart.getDate() + idx);
                const d = toDateKey(day);
                const dayName = day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: '2-digit' });
                const dayItems = visibleBookings.filter(b => b.date === d);
                return `
                  <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-shadow-xs d-flex flex-column justify-content-between">
                    <div>
                      <div class="d-flex align-items-center justify-content-between ff-pb-12 ff-border-bottom ff-border-line">
                        <h3 class="ff-weight-semibold ff-fs-14 ff-text-ink">${dayName}</h3>
                        <span class="ff-fs-12 ff-weight-semibold ff-px-10 ff-py-2 ff-radius-999 ff-bg-slate-100 ff-text-ink ff-tabular-nums">${dayItems.length}</span>
                      </div>
                      <div class="ff-space-y-10 ff-mt-12">
                        ${dayItems.length === 0 ? `
                          <p class="ff-fs-12 ff-text-muted ff-py-24 text-center">No scheduled appointments yet.</p>
                        ` : dayItems.map(item => `
                          <div onclick="openCalendarEventModal('${item.id}')" class="ff-p-12 ff-radius-12 ff-border ff-border-line ff-hover-border-primary ff-bg-slate-50-a60 ff-cursor-pointer ff-transition-all">
                            <div class="d-flex justify-content-between align-items-center ff-fs-12 ff-tabular-nums">
                              <span class="ff-weight-semibold ff-text-primary">${escapeHTML(item.time)}</span>
                              <span class="ff-px-10 ff-py-2 ff-radius-999 ff-fs-11 ff-weight-medium ff-border ${getStatusBadgeClasses(item.status)}">${item.status}</span>
                            </div>
                            <p class="ff-weight-semibold ff-fs-14 ff-text-ink ff-mt-4">${escapeHTML(item.petName)} <span class="ff-weight-normal ff-fs-12 ff-text-muted">• ${escapeHTML(item.ownerName)}</span></p>
                            <p class="ff-fs-12 ff-text-muted">${escapeHTML(item.service)} (${escapeHTML(item.groomer)})</p>
                          </div>
                        `).join('')}
                      </div>
                    </div>
                    <button onclick="openNewBookingModal('10:30 AM', state.groomers[0] || '', '${d}')" class="ff-mt-16 w-100 ff-py-8 ff-radius-999 ff-border ff-border-dashed ff-border-slate-300 ff-hover-border-primary ff-fs-12 ff-weight-semibold ff-text-muted ff-hover-text-primary">
                      + Book on ${day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </button>
                  </div>
                `;
            }).join('')}
            </div>
          `}
        </div>
      `;
}

function renderCustomersView() {
    const q = state.searchQuery.trim().toLowerCase();
    const filteredCustomers = state.customers.filter(c =>
        !q ||
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        (Array.isArray(c.pets) && c.pets.some(p =>
            String(p.name || '').toLowerCase().includes(q) ||
            String(p.breed || '').toLowerCase().includes(q) ||
            String(p.size || '').toLowerCase().includes(q) ||
            String(p.species || '').toLowerCase().includes(q)
        ))
    );

    const selected = filteredCustomers.find(c => c.id === state.selectedCustomerId) || filteredCustomers[0] || null;
    const ownerHistory = selected
        ? state.bookings
            .filter(b => b.ownerId === selected.id)
            .sort((a, b) => getBookingDateTime(b).localeCompare(getBookingDateTime(a)))
        : [];
    const customerEmptyMessage = state.customers.length === 0
        ? 'No customers yet.'
        : 'No matching pet owners found.';

    return `
        <div class="d-grid ff-grid-cols-1 ff-lg-grid-cols-12 ff-gap-20 fade-in">
          <div class="ff-lg-col-span-7 ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
            <div class="d-flex align-items-center justify-content-between ff-pb-16 ff-border-bottom ff-border-line">
              <div>
                <h2 class="ff-fs-16 ff-leading-24px ff-weight-semibold ff-text-ink">Pet Owners Directory</h2>
                <p class="ff-fs-13 ff-text-muted">Click an owner row to view registered pet profiles & remarks</p>
              </div>
              <span class="ff-fs-12 ff-weight-semibold ff-bg-slate-100 ff-text-ink ff-px-12 ff-py-4 ff-radius-999 ff-tabular-nums">${filteredCustomers.length} Owners</span>
            </div>

            <div class="ff-overflow-x-auto ff-mt-12">
              <table class="w-100 text-start ff-border-collapse ff-min-w-540px">
                <thead>
                  <tr class="ff-fs-11 ff-leading-16px ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-muted ff-border-bottom ff-border-line">
                    <th class="ff-py-12 ff-px-12">Owner Name & Contact</th>
                    <th class="ff-py-12 ff-px-12">Pets</th>
                    <th class="ff-py-12 ff-px-12 text-center">Bookings</th>
                    <th class="ff-py-12 ff-px-12 text-end">Last Visit</th>
                  </tr>
                </thead>
                <tbody class="ff-divide-y ff-divide-line ff-fs-14 ff-leading-20px">
                  ${filteredCustomers.length === 0 ? `
                    <tr><td colspan="4" class="ff-py-32 text-center ff-fs-13 ff-text-muted">${customerEmptyMessage}</td></tr>
                  ` : filteredCustomers.map(c => {
        const isSelected = selected && selected.id === c.id;
        const pets = Array.isArray(c.pets) ? c.pets : [];
        return `
                      <tr
                        onclick="selectCustomer('${c.id}')"
                        class="ff-cursor-pointer ff-transition-colors ${isSelected ? 'ff-bg-mint-a60' : 'ff-hover-bg-slate-50'}"
                      >
                        <td class="ff-py-14 ff-px-12">
                          <span class="ff-weight-semibold ff-text-ink d-block">${escapeHTML(c.name)}</span>
                          <span class="ff-fs-12 ff-text-muted ff-tabular-nums">${escapeHTML(c.phone || '—')}</span>
                        </td>
                        <td class="ff-py-14 ff-px-12">
                          <div class="d-flex flex-wrap ff-gap-4">
                            ${pets.length === 0 ? '<span class="ff-fs-12 ff-text-muted">No pets</span>' : pets.map(p => `
                              <span class="ff-fs-11 ff-weight-medium ff-px-10 ff-py-2 ff-radius-999 ff-bg-primary-a10 ff-text-primary">
                                ${escapeHTML(p.name)}
                              </span>
                            `).join('')}
                          </div>
                        </td>
                        <td class="ff-py-14 ff-px-12 text-center ff-weight-semibold ff-text-ink ff-tabular-nums">${state.bookings.filter(b => b.ownerId === c.id).length}</td>
                        <td class="ff-py-14 ff-px-12 text-end ff-fs-12 ff-text-muted ff-tabular-nums text-nowrap">${getCustomerLastVisit(c)}</td>
                      </tr>
                    `;
    }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="ff-lg-col-span-5 ff-space-y-20">
            ${!selected ? `
              <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-40 text-center ff-text-muted ff-fs-14">
                No customer profiles yet.
              </div>
            ` : `
              <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
                <div class="d-flex flex-column flex-wrap align-items-sm-center justify-content-between ff-gap-12 ff-pb-16 ff-border-bottom ff-border-line">
                  <div style="min-width:0;overflow-wrap:anywhere">
                    <span class="ff-fs-11 ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-primary">Owner Profile • ${escapeHTML(selected.id)}</span>
                    <h3 class="ff-fs-18 ff-weight-bold ff-text-ink">${escapeHTML(selected.name)}</h3>
                    <p class="ff-fs-12 ff-text-muted ff-mt-2 ff-tabular-nums">${escapeHTML(selected.phone || '—')}${selected.email ? ` • ${escapeHTML(selected.email)}` : ''}</p>
                  </div>
                  <div class="owner-actions">
                  <button type="button" class="primary" onclick="bookForOwner('${selected.id}')">
                    + Book
                  </button>
                  <button type="button" class="${selected.active ? 'danger' : ''}" onclick="changeCustomerStatus('${selected.id}', ${!selected.active})">
                    ${selected.active ? 'Deactivate' : 'Reactivate'}
                  </button>
                  </div>
                </div>

                <h4 class="ff-fs-11 ff-weight-semibold text-uppercase ff-tracking-0p05em ff-text-muted ff-mt-16 ff-mb-12">Registered Pets (${(selected.pets || []).length})</h4>
                <div class="ff-space-y-12">
                  ${!(selected.pets && selected.pets.length) ? `
                    <p class="ff-fs-13 ff-text-muted">No pet profiles registered yet.</p>
                  ` : selected.pets.map(pet => `
                    <div class="ff-radius-16 ff-bg-surface-mint-a55 ff-border ff-border-line ff-p-16 ff-space-y-10">
                      <div class="d-flex align-items-center justify-content-between ff-gap-8">
                        <div class="d-flex align-items-center ff-gap-10">
                          <span class="ff-w-36px ff-h-36px ff-radius-999 ff-bg-mint ff-text-green d-flex align-items-center justify-content-center ff-weight-bold ff-fs-16">🐾</span>
                          <div>
                            <h5 class="ff-weight-semibold ff-text-ink ff-fs-14">${escapeHTML(pet.name)}</h5>
                            <p class="ff-fs-12 ff-text-muted">${escapeHTML(pet.breed)} • ${escapeHTML(pet.age)}</p>
                          </div>
                        </div>
                        <span class="ff-fs-11 ff-weight-semibold ff-px-10 ff-py-4 ff-radius-999 ff-bg-white ff-border ff-border-line ff-text-ink ff-tabular-nums">${escapeHTML(pet.weight)}</span>
                      </div>

                      <div class="ff-bg-amber-50-a90 ff-border ff-border-amber-200-a80 ff-radius-12 ff-p-10 ff-fs-12 ff-space-y-4">
                        <p class="ff-text-amber-950"><strong>Temperament:</strong> ${escapeHTML(pet.temperament)}</p>
                        <p class="ff-text-amber-900"><strong>Allergies / Care:</strong> ${escapeHTML(pet.allergies)}</p>
                      </div>

                      <div class="d-flex align-items-center justify-content-between ff-fs-12 ff-pt-4">
                        <span class="ff-text-muted ff-weight-medium">Vaccination Status:</span>
                        <span class="ff-px-10 ff-py-2 ff-radius-999 ff-bg-mint ff-text-green ff-weight-semibold ff-fs-11">✓ ${escapeHTML(pet.vaccines)}</span>
                      </div>
                      <div class="owner-actions mt-2">
                        <button type="button" onclick="showPetBookings('${selected.id}', '${pet.id}')">Grooming History</button>
                        <button type="button" class="danger" onclick="archiveAdminPet('${pet.id}')">Archive Pet</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-sm-p-24 ff-shadow-xs">
                <h4 class="ff-fs-16 ff-weight-semibold ff-text-ink ff-mb-12">Appointment History (${ownerHistory.length})</h4>
                <div class="ff-space-y-10">
                  ${ownerHistory.length === 0 ? `
                    <p class="ff-fs-12 ff-text-muted">No appointments logged.</p>
                  ` : ownerHistory.map(h => `
                    <div class="ff-p-14 ff-radius-12 ff-bg-slate-50 ff-border ff-border-line ff-space-y-6">
                      <div class="d-flex align-items-center justify-content-between ff-gap-8">
                        <span class="ff-weight-semibold ff-fs-12 ff-text-primary ff-tabular-nums">${escapeHTML(h.id)} • ${new Date(`${h.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${escapeHTML(h.time)}</span>
                        <span class="ff-px-10 ff-py-2 ff-radius-999 ff-fs-11 ff-weight-medium ff-border ${getStatusBadgeClasses(h.status)}">${h.status}</span>
                      </div>
                      <p class="ff-weight-semibold ff-fs-13 ff-text-ink">${escapeHTML(h.petName)} — ${escapeHTML(h.service)}</p>
                      <p class="ff-fs-12 ff-text-muted">Groomer: ${escapeHTML(h.groomer)} • Total: ₱${getBookingTotalAmount(h).toLocaleString()}</p>
                      <p class="ff-fs-12 ff-text-muted">Paid: ₱${getTotalPaidAmount(h).toLocaleString()} • Balance due: ₱${getBookingBalanceDue(h).toLocaleString()}</p>
                      <p class="ff-fs-12 ff-text-muted ff-bg-white ff-px-12 ff-py-8 ff-radius-8 ff-border ff-border-line">
                        <strong class="ff-text-ink">Remark:</strong> ${escapeHTML(h.remarks)}
                      </p>
                    </div>
                  `).join('')}
                </div>
              </div>
            `}
          </div>
        </div>
      `;
}

function renderServicesView() {
    const categories = ['All', 'Dog Grooming', 'Cat Grooming', 'Other Services'];
    const q = state.searchQuery.trim().toLowerCase();
    const filteredServices = state.services.filter(s => {
        const matchCat = state.servicesCategory === 'All' || s.category === state.servicesCategory;
        const matchSearch = !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
        return matchCat && matchSearch;
    });

    const dogServices = filteredServices.filter(s => s.category === 'Dog Grooming');
    const catServices = filteredServices.filter(s => s.category === 'Cat Grooming');
    const showAddons = state.servicesCategory === 'All' || state.servicesCategory === 'Other Services';

    const renderPackageTable = (title, services, sizeLabels) => `
        <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-16 ff-sm-p-20 ff-shadow-xs overflow-hidden">
          <h3 class="ff-fs-18 ff-weight-bold ff-text-primary ff-mb-16">${title}</h3>
          <div class="ff-overflow-x-auto">
            <table class="w-100 ff-min-w-700px text-center ff-border-collapse">
              <thead>
                <tr>
                  <th class="text-start ff-fs-12 ff-text-muted ff-px-12 ff-py-12 ff-border-bottom ff-border-line">Care Package</th>
                  ${sizeLabels.map(size => `
                    <th class="ff-px-12 ff-py-12 ff-border-bottom ff-border-line ff-fs-12 ff-weight-bold ff-text-white ff-bg-green">${size.label}<br><span class="ff-fs-10 ff-weight-semibold">${size.weight}</span></th>
                  `).join('')}
                </tr>
              </thead>
              <tbody>
                ${services.map((s, index) => `
                  <tr class="${index % 2 === 0 ? 'ff-bg-slate-50-a60' : 'ff-bg-white'}">
                    <td class="text-start ff-px-12 ff-py-12 ff-border-bottom ff-border-line">
                      <div class="ff-weight-bold ff-fs-13 ff-text-ink">${escapeHTML(s.name)}</div>
                      <div class="ff-fs-11 ff-mt-4
                            ${s.active ? 'text-success' : 'text-danger'}">

                            ${s.active ? 'Active' : 'Inactive'}

                        </div>

                        <div class="d-flex flex-wrap gap-2 mt-2">

                            <button type="button"
                                onclick="openServiceEditor('${s.id}')"
                                class="btn btn-sm btn-outline-primary">

                                Edit

                            </button>

                            <button type="button"
                                onclick="toggleServiceAvailability('${s.id}')"
                                class="btn btn-sm
                                ${s.active ? 'btn-outline-danger' : 'btn-outline-success'}">

                                ${s.active ? 'Deactivate' : 'Activate'}

                            </button>

                        </div>
                    </td>
                    ${sizeLabels.map(size => `
                      <td class="ff-px-12 ff-py-12 ff-border-bottom ff-border-line ff-weight-bold ff-fs-13 ff-tabular-nums">${s.prices[size.key] == null
                            ? '—'
                            : '₱' + Number(s.prices[size.key]).toLocaleString()}</td>
                    `).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

    const packageTables = `
        ${dogServices.length ? renderPackageTable('Dog Grooming', dogServices, [
        { key: 'Small', label: 'SMALL', weight: '≤5KG' },
        { key: 'Medium', label: 'MEDIUM', weight: '6–11KG' },
        { key: 'Large', label: 'LARGE', weight: '12–20KG' },
        { key: 'X-Large', label: 'X-LARGE', weight: '20+KG' },
        { key: 'XX-Large', label: 'XX-LARGE', weight: '30+KG' }
    ]) : ''}
        ${catServices.length ? renderPackageTable('Cat Grooming', catServices, [
        { key: 'Small', label: 'SMALL', weight: '≤3KG' },
        { key: 'Medium', label: 'MEDIUM', weight: '>3–6KG' },
        { key: 'Large', label: 'LARGE', weight: '>6KG' }
    ]) : ''}
      `;

    return `
        <div class="ff-space-y-20 fade-in">
          <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-16 ff-sm-p-20 ff-shadow-xs d-flex flex-column flex-sm-row align-items-sm-center justify-content-between ff-gap-16">
            <div class="d-flex flex-wrap align-items-center ff-gap-8">
              ${categories.map(cat => `
                <button
                  onclick="setServicesCategory('${cat}')"
                  class="ff-px-16 ff-py-8 ff-radius-999 ff-fs-13 ff-weight-semibold ff-transition-all ${state.servicesCategory === cat
            ? 'ff-bg-primary ff-text-white ff-shadow-xs'
            : 'ff-bg-slate-100 ff-text-muted ff-hover-bg-slate-200 ff-hover-text-ink'
        }"
                >
                  ${cat}
                </button>
              `).join('')}
            </div>

            <button onclick="openServiceEditor()" class="ff-px-20 ff-py-10 ff-radius-999 ff-bg-mint ff-hover-bg-mint-soft ff-text-green ff-fs-13 ff-weight-semibold d-flex align-items-center justify-content-center ff-gap-6 ff-transition-colors ff-cursor-pointer">
              <span class="ff-fs-16 ff-leading-tight">+</span> Add New Service
            </button>
          </div>

          ${packageTables}

          <section class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-shadow-xs">
            <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between ff-gap-8 ff-mb-16">
              <div>
                <h3 class="ff-fs-16 ff-weight-bold ff-text-primary">Groomers</h3>
                <p class="ff-fs-12 ff-text-muted ff-mt-4">Saved groomers are available for new bookings and calendar filters.</p>
              </div>
            </div>
            <div class="ff-space-y-10">
              ${state.groomers.length === 0 ? `
                <p class="ff-fs-13 ff-text-muted">No groomers added yet.</p>
              ` : state.groomers.map((groomer, index) => `
                <div class="groomer-row d-flex flex-column flex-sm-row ff-gap-8">
                  <input readonly id="groomerName-${index}" value="${escapeHTML(groomer)}" maxlength="60" aria-label="Groomer ${index + 1} name"
                    class="ff-flex-fill ff-radius-12 ff-border ff-border-slate-300 ff-px-12 ff-py-8 ff-fs-14 ff-text-ink">
                  <div class="owner-actions">
                    <button type="button" onclick="editGroomer(this, ${index})">Edit</button>
                    <button type="button" class="danger" onclick="requestGroomerRemoval(${index})">Remove</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <form onsubmit="event.preventDefault(); addGroomer();" class="d-flex flex-column flex-sm-row ff-gap-8 ff-mt-16 ff-pt-16 ff-border-top ff-border-line">
              <input id="newGroomerName" maxlength="60" placeholder="New groomer name" aria-label="New groomer name"
                class="ff-flex-fill ff-radius-12 ff-border ff-border-slate-300 ff-px-12 ff-py-8 ff-fs-14 ff-text-ink">
              <button type="submit" class="ff-px-16 ff-py-8 ff-radius-12 ff-fs-14 ff-weight-semibold ff-bg-mint ff-hover-bg-mint-soft ff-text-green">Add Groomer</button>
            </form>
          </section>

          ${showAddons ? `
            <div class="d-grid ff-grid-cols-1 ff-xl-grid-cols-2 ff-gap-20">
              <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-shadow-xs">
                <h3 class="ff-fs-16 ff-weight-bold ff-text-primary ff-mb-16">Inclusions</h3>
                <div class="d-grid ff-grid-cols-1 ff-sm-grid-cols-2 ff-gap-16">
                  <div>
                    <h4 class="ff-fs-13 ff-weight-bold ff-text-ink ff-mb-8">Essential Care</h4>
                    <ul class="ff-space-y-6 ff-fs-12 ff-text-gray">
                      <li>✓ Full Bathing</li>
                      <li>✓ Blow Dry</li>
                      <li>✓ Coat Brushing</li>
                      <li>✓ Nail Clipping</li>
                      <li>✓ Ear Cleaning</li>
                    </ul>
                  </div>
                  <div>
                    <h4 class="ff-fs-13 ff-weight-bold ff-text-ink ff-mb-8">Deluxe Care</h4>
                    <ul class="ff-space-y-6 ff-fs-12 ff-text-gray">
                      <li>✓ Complete Care</li>
                      <li>✓ Special Cut</li>
                      <li>✓ Nail Filing</li>
                      <li>✓ Teeth Brushing</li>
                      <li>✓ Tear Stain Wipe</li>
                      <li>✓ Priority Handling</li>
                    </ul>
                  </div>
                  <div class="ff-sm-col-span-2">
                    <h4 class="ff-fs-13 ff-weight-bold ff-text-ink ff-mb-8">Complete Care</h4>
                    <div class="d-grid ff-grid-cols-2 ff-gap-6 ff-fs-12 ff-text-gray">
                      <span>✓ Essential Care</span>
                      <span>✓ Paw Pad Trim</span>
                      <span>✓ Cologne</span>
                      <span>✓ Basic Trim</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="ff-bg-white ff-radius-16 ff-border ff-border-line ff-p-20 ff-shadow-xs">
                <h3 class="ff-fs-16 ff-weight-bold ff-text-primary ff-mb-16">Other Services</h3>
                <div class="ff-overflow-x-auto">
                  <table class="w-100 ff-min-w-480px ff-fs-12 ff-border-collapse">
                    <thead>
                      <tr class="ff-bg-green ff-text-white">
                        <th class="text-start ff-px-12 ff-py-10">Size-Based</th>
                        <th class="ff-px-8 ff-py-10">Small<br><span class="ff-fs-9">≤5KG</span></th>
                        <th class="ff-px-8 ff-py-10">Medium<br><span class="ff-fs-9">6–11KG</span></th>
                        <th class="ff-px-8 ff-py-10">Large<br><span class="ff-fs-9">12–20KG</span></th>
                        <th class="ff-px-8 ff-py-10">X-Large<br><span class="ff-fs-9">20+KG</span></th>
                        <th class="ff-px-8 ff-py-10">XX-Large<br><span class="ff-fs-9">30+KG</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td class="ff-px-12 ff-py-10 ff-weight-medium">Dematting</td><td class="text-center ff-weight-bold">₱200</td><td class="text-center ff-weight-bold">₱300</td><td class="text-center ff-weight-bold">₱400</td><td class="text-center ff-weight-bold">₱550</td><td class="text-center ff-weight-bold">₱750</td></tr>
                      <tr class="ff-bg-slate-50"><td class="ff-px-12 ff-py-10 ff-weight-medium">Deshedding</td><td class="text-center ff-weight-bold">₱150</td><td class="text-center ff-weight-bold">₱200</td><td class="text-center ff-weight-bold">₱300</td><td class="text-center ff-weight-bold">₱450</td><td class="text-center ff-weight-bold">₱650</td></tr>
                    </tbody>
                  </table>
                </div>

                <div class="d-grid ff-grid-cols-1 ff-sm-grid-cols-2 ff-gap-x-24 ff-gap-y-8 ff-mt-16 ff-fs-12 ff-text-ink-soft">
                  <div class="d-flex justify-content-between ff-border-bottom ff-border-slate-100 ff-py-6"><span>Teeth Brushing</span><strong>₱150</strong></div>
                  <div class="d-flex justify-content-between ff-border-bottom ff-border-slate-100 ff-py-6"><span>Whitening Shampoo</span><strong>₱150</strong></div>
                  <div class="d-flex justify-content-between ff-border-bottom ff-border-slate-100 ff-py-6"><span>Nail Filing</span><strong>₱150</strong></div>
                  <div class="d-flex justify-content-between ff-border-bottom ff-border-slate-100 ff-py-6"><span>Tear Stain Wipe</span><strong>₱100</strong></div>
                  <div class="d-flex justify-content-between ff-border-bottom ff-border-slate-100 ff-py-6"><span>Medicated Bath</span><strong style="color: #000000;">₱250</strong></div>
                  <div class="d-flex justify-content-between ff-border-bottom ff-border-slate-100 ff-py-6"><span>Anal Gland</span><strong>₱200</strong></div>
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      `;
}

function showPetBookings(ownerId, petId) {
    const pet = state.customers.find(c => c.id === ownerId)?.pets.find(p => p.id === petId);
    if (!pet) return;
    state.historyPet = pet;
    state.bookingsFilter = 'All';
    state.bookingsDateFilter = 'All Dates';
    switchTab('bookings', true);
    document.getElementById('tabContent').scrollIntoView({ block: 'start' });
}

function bookForOwner(id) {
    const owner = state.customers.find(c => c.id === id);
    const pet = owner.pets[0];
    openNewBookingModal('01:00 PM', state.groomers[0] || '', getTodayDateKey(), owner.name, owner.phone || '', pet?.name || '', pet?.breed || '');
    if (pet && state.groomers.length) setBookingSpecies(pet.species, pet.size);
}

function switchTab(tabName, keepHistory = false) {
    if (!keepHistory) state.historyPet = null;
    state.searchQuery = searchInput.value = '';
    clearSearchBtn.classList.add('d-none');
    state.activeTab = tabName;
    document.getElementById('sidebar').classList.add('ff-sidebar-offscreen');
    document.getElementById('sidebarBackdrop').classList.add('d-none');
    renderActiveTab();
}

function setBookingsFilter(status) {
    state.bookingsFilter = status;
    renderActiveTab();
}

function setBookingsDateFilter(val) {
    state.bookingsDateFilter = val;
    renderActiveTab();
}

function setCalendarView(view) {
    state.calendarView = view;
    renderActiveTab();
}

function navigateCalendar(direction) {
    const date = new Date(`${state.calendarDate || getTodayDateKey()}T12:00:00`);
    if (state.calendarView === 'Month') {
        date.setMonth(date.getMonth() + direction);
    } else if (state.calendarView === 'Week') {
        date.setDate(date.getDate() + (direction * 7));
    } else {
        date.setDate(date.getDate() + direction);
    }
    state.calendarDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    renderActiveTab();
}

function goToToday() {
    state.calendarDate = getTodayDateKey();
    renderActiveTab();
}

function selectCalendarDate(dateKey) {
    state.calendarDate = dateKey;
    state.calendarView = 'Day';
    renderActiveTab();
}

function setCalendarGroomer(groomer) {
    state.calendarGroomer = groomer;
    renderActiveTab();
}

function selectCustomer(custId) {
    state.selectedCustomerId = custId;
    renderActiveTab();


}

async function changeCustomerStatus(customerId, isActive) {
    const action = isActive ? 'reactivate' : 'deactivate';

    if (!confirm(`Are you sure you want to ${action} this customer?`)) {
        return;
    }

    try {
        const response = await postAdminForm(
            '/User/SetCustomerStatus',
            {
                userId: customerId,
                isActive: isActive
            }
        );

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        await loadDashboardData();

        showToast(result.message, 'success');

    } catch (error) {
        showToast(error.message, 'info');
    }
}

async function archiveAdminPet(petId) {
    if (!confirm('Are you sure you want to archive this pet?')) {
        return;
    }

    try {
        const response = await postAdminForm(
            '/Pet/ArchivePet',
            {
                petId: petId
            }
        );

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        await loadDashboardData();

        showToast(result.message, 'success');

    } catch (error) {
        showToast(error.message, 'info');
    }
}

function setServicesCategory(cat) {
    state.servicesCategory = cat;
    renderActiveTab();
}

function editGroomer(button, index) {
    const field = document.getElementById(`groomerName-${index}`);
    const cancel = button.nextElementSibling;
    field.readOnly = false;
    button.textContent = 'Save changes';
    button.classList.add('primary');
    button.disabled = true;
    button.onclick = () => updateGroomerName(index);
    cancel.textContent = 'Cancel';
    cancel.classList.remove('danger');
    cancel.onclick = () => renderActiveTab();
    field.oninput = () => {
        button.disabled = !field.value.trim() || field.value.trim() === state.groomers[index];
    };
    field.select();
}

async function saveGroomerChange(action, values, button, message) {
    if (savingGroomer) return false;
    savingGroomer = true;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Saving…';
    try {
        const response = await postAdminForm('/Admin/' + action, values);
        if (!(await response.json()).success) throw new Error('Save failed.');
        showToast(message, 'success');
        return true;
    } catch (error) {
        showToast(error.message, 'info');
        return false;
    } finally {
        savingGroomer = false;
        button.disabled = false;
        button.textContent = label;
    }
}

async function updateGroomerName(index) {
    const input = document.getElementById(`groomerName-${index}`);
    const name = input.value.trim();
    const previousName = state.groomers[index];
    if (!name) {
        showToast('Groomer name cannot be empty.', 'info');
        return;
    }
    if (state.groomers.some((groomer, groomerIndex) => groomerIndex !== index && groomer.toLowerCase() === name.toLowerCase())) {
        showToast('A groomer with that name already exists.', 'info');
        return;
    }
    if (name === previousName) return;

    const saved = await saveGroomerChange('SaveGroomer',
        { id: groomerRecords[index].id, previousName, name },
        input.closest('.groomer-row').querySelector('button'), 'Groomer name saved.');
    if (!saved) return;
    state.bookings.forEach(booking => {
        if (booking.groomer === previousName) booking.groomer = name;
    });
    if (state.calendarGroomer === previousName) state.calendarGroomer = name;
    await loadDashboardData();
}

async function addGroomer() {
    const input = document.getElementById('newGroomerName');
    const name = input.value.trim();
    if (!name) {
        showToast('Enter a groomer name to add.', 'info');
        return;
    }
    if (state.groomers.some(groomer => groomer.toLowerCase() === name.toLowerCase())) {
        showToast('A groomer with that name already exists.', 'info');
        return;
    }
    if (await saveGroomerChange('SaveGroomer', { name }, input.form.querySelector('button'), 'Groomer saved.'))
        await loadDashboardData();
}

function getGroomerRemovalError(index) {
    if (state.groomers.length <= 1) {
        return 'Keep at least one groomer available for booking.';
    }
    const name = state.groomers[index];
    if (!name) return 'This groomer could not be found.';
    const hasFutureBooking = state.bookings.some(booking =>
        booking.groomer === name && booking.date >= getTodayDateKey() && booking.status !== 'Cancelled'
    );
    if (hasFutureBooking) {
        return 'Reschedule or cancel this groomer’s upcoming appointments before removing them.';
    }
    return '';
}

function requestGroomerRemoval(index) {
    const error = getGroomerRemovalError(index);
    if (error) {
        showToast(error, 'info');
        return;
    }
    state.activeGroomerRemovalIndex = index;
    document.getElementById('removeGroomerName').textContent = state.groomers[index];
    openModal('removeGroomerModal');
    document.getElementById('cancelRemoveGroomerBtn').focus();
}

function cancelGroomerRemoval() {
    state.activeGroomerRemovalIndex = null;
    closeModal('removeGroomerModal');
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.activeGroomerRemovalIndex !== null) {
        cancelGroomerRemoval();
    }
});

async function confirmGroomerRemoval() {
    const index = state.activeGroomerRemovalIndex;
    const error = getGroomerRemovalError(index);
    if (error) {
        cancelGroomerRemoval();
        showToast(error, 'info');
        return;
    }
    const name = state.groomers[index];

    if (!await saveGroomerChange('RemoveGroomer',
        { id: groomerRecords[index].id, previousName: name },
        document.getElementById('confirmRemoveGroomerBtn'), 'Groomer removed.')) return;
    if (state.calendarGroomer === name) state.calendarGroomer = 'All Groomers';
    cancelGroomerRemoval();
    await loadDashboardData();
}
function updateServicePriceFields() {
    const category = document.getElementById('nsCategory').value;

    const isCat =
        category === 'Cat Grooming' ||
        category === 'Cat AddOn';

    ['nsPriceXL', 'nsPriceXXL'].forEach(id => {
        const input = document.getElementById(id);

        input.disabled = isCat;

        if (isCat) {
            input.value = '';
        }
    });
}

function openServiceEditor(serviceId = null) {
    const form = document.getElementById('newServiceForm');

    form.reset();

    const service = serviceId === null
        ? null
        : state.services.find(
            s => String(s.id) === String(serviceId)
        );

    if (serviceId !== null && !service) {
        showToast('Service not found.', 'info');
        return;
    }

    const categoryInput = document.getElementById('nsCategory');

    document.getElementById('nsServiceId').value =
        service ? service.id : '0';

    document.getElementById('nsName').value =
        service ? service.name : '';

    categoryInput.disabled = false;

    let category = 'Dog Grooming';

    if (service) {
        if (service.serviceType === 'Package') {
            category = service.petType === 'Cat'
                ? 'Cat Grooming'
                : 'Dog Grooming';
        } else {
            category = service.petType === 'Dog'
                ? 'Dog AddOn'
                : service.petType === 'Cat'
                    ? 'Cat AddOn'
                    : 'Other Services';
        }
    }

    categoryInput.value = category;

    const fields = {
        nsPriceS: 'Small',
        nsPriceM: 'Medium',
        nsPriceL: 'Large',
        nsPriceXL: 'XL',
        nsPriceXXL: 'XXL'
    };

    Object.entries(fields).forEach(([id, size]) => {
        document.getElementById(id).value =
            service?.prices?.[size] ?? '';
    });

    // Existing service categories cannot be changed.
    categoryInput.disabled = Boolean(service);

    updateServicePriceFields();

    openModal('newServiceModal');
}

document.getElementById('nsCategory')
    .addEventListener('change', updateServicePriceFields);
async function toggleServiceAvailability(serviceId) {
    const service = state.services.find(
        s => String(s.id) === String(serviceId)
    );

    if (!service) return;

    const newStatus = !service.active;

    const action = newStatus
        ? 'activate'
        : 'deactivate';

    if (!confirm(`Do you want to ${action} ${service.name}?`)) {
        return;
    }

    try {
        const response = await postAdminForm(
            '/GroomingService/SetAvailability',
            {
                serviceId: service.id,
                isActive: newStatus
            }
        );

        const result = await response.json();

        if (!result.success) {
            throw new Error(
                result.message || 'Unable to update service.'
            );
        }

        await loadDashboardData();

        showToast(result.message, 'success');

    } catch (error) {
        showToast(error.message, 'info');
    }
}   

function openModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('d-none');
    el.classList.add('d-flex');
}

function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.add('d-none');
    el.classList.remove('d-flex');
}

function openReceiptModal(bookingId) {
    const b = state.bookings.find(
        x => x.id === bookingId
    );

    if (!b) return;

    state.activeReceiptBookingId = bookingId;

    document.getElementById(
        'receiptModalTitle'
    ).textContent = `Booking ${b.id}`;

    document.getElementById(
        'receiptOwnerPet'
    ).textContent = `${b.ownerName} • ${b.petName}`;

    document.getElementById(
        'receiptAmount'
    ).textContent = Number.isFinite(b.depositAmount) && b.depositAmount > 0
        ? '₱' + b.depositAmount.toLocaleString() : 'Not recorded';

    document.getElementById(
        'receiptServiceTotal'
    ).textContent = Number.isFinite(b.totalAmount)
            ? `₱${b.totalAmount.toLocaleString()}`
            : 'Not recorded';

    document.getElementById(
        'receiptDepositPaid'
    ).textContent = 'Not recorded';

    document.getElementById(
        'receiptBalancePaid'
    ).textContent = 'Not recorded';

    document.getElementById(
        'receiptBalanceDue'
    ).textContent = 'Not recorded';

    document.getElementById(
        'receiptRefNo'
    ).textContent = b.receiptRef || 'N/A';

    document.getElementById(
        'receiptTimestamp'
    ).textContent = '';

    // Actual uploaded receipt
    const proofImage = document.getElementById(
        'receiptProofImage'
    );

    const proofLink = document.getElementById(
        'receiptProofLink'
    );

    const proofMissing = document.getElementById(
        'receiptProofMissing'
    );

    proofImage.removeAttribute('src');
    proofLink.removeAttribute('href');

    proofLink.classList.add('d-none');
    proofMissing.classList.remove('d-none');

    proofMissing.textContent =
        'No payment proof uploaded.';

    if (b.proofUrl) {
        proofImage.onload = function () {
            proofLink.classList.remove('d-none');
            proofMissing.classList.add('d-none');
        };

        proofImage.onerror = function () {
            proofLink.classList.add('d-none');
            proofMissing.classList.remove('d-none');

            proofMissing.textContent =
                'Unable to load payment proof.';
        };

        proofLink.href = b.proofUrl;
        proofImage.src = b.proofUrl;
    }

    const verifyStateEl = document.getElementById(
        'receiptVerifyState'
    );

    const approveBtn = document.getElementById(
        'approveDepositBtn'
    );

    const recordBalanceBtn = document.getElementById(
        'recordBalanceBtn'
    );

    // Balance payment recording is not connected yet.
    recordBalanceBtn.classList.add('d-none');

    if (b.paymentVerified) {
        verifyStateEl.textContent =
            'Verified by Admin';

        verifyStateEl.className =
            'ff-text-paid-green ff-weight-bold';

        approveBtn.classList.add('d-none');
    } else {
        verifyStateEl.textContent =
            b.status === 'Cancelled'
                ? 'Cancelled'
                : 'Awaiting Verification';

        verifyStateEl.className =
            'ff-text-amber-600 ff-weight-bold';

        approveBtn.classList.toggle(
            'd-none',
            b.status !== 'Pending' || !b.receiptRef
        );
    }

    openModal('receiptModal');
}   

function recordBalancePayment() {
    showToast(
        'Balance payment recording is not yet available.',
        'info'
    );
}

async function saveAppointmentStatus(
    bookingId,
    newStatus,
    adminRemarks,
    paymentVerified = false
) {
    const response = await postAdminForm(
        '/Admin/UpdateAppointmentStatus',
        {
            appointmentId: bookingId,
            newStatus: newStatus,
            adminRemarks: adminRemarks ?? '',
            paymentVerified: paymentVerified
        }
    );

    const result = await response.json();

    if (!result.success) {
        throw new Error(
            result.message || 'Unable to update appointment.'
        );
    }

    await loadDashboardData();

    showToast(
        result.message || 'Appointment updated successfully.',
        'success'
    );
}   

async function approveCurrentDeposit() {
    const b = state.bookings.find(
        x => x.id === state.activeReceiptBookingId
    );

    if (!b) {
        showToast('Appointment not found.', 'info');
        return;
    }

    if (b.status !== 'Pending' || b.paymentVerified) {
        showToast(
            'This appointment cannot be verified.',
            'info'
        );
        return;
    }

    if (!b.receiptRef) {
        showToast(
            'Payment reference number is missing.',
            'info'
        );
        return;
    }

    const approved = confirm(
        'Have you independently verified the customer’s payment?'
    );

    if (!approved) return;

    const button = document.getElementById(
        'approveDepositBtn'
    );

    button.disabled = true;

    try {
        await saveAppointmentStatus(
            b.id,
            'Confirmed',
            b.remarks || '',
            true
        );

        closeModal('receiptModal');

    } catch (error) {
        showToast(error.message, 'info');
    } finally {
        button.disabled = false;
    }
}

function openRemarksModal(bookingId) {
    const b = state.bookings.find(
        x => x.id === bookingId
    );

    if (!b) return;

    state.activeRemarksBookingId = bookingId;

    document.getElementById('remarksModalTitle')
        .textContent =
        `${b.petName} (${b.ownerName}) • ${b.id}`;

    const allowedStatuses = {
        'Pending': [
            'Pending',
            'Confirmed',
            'Cancelled'
        ],
        'Confirmed': [
            'Confirmed',
            'In Progress',
            'Completed',
            'Cancelled'
        ],
        'In Progress': [
            'In Progress',
            'Completed'
        ],
        'Completed': ['Completed'],
        'Cancelled': ['Cancelled']
    };

    const statusSelect = document.getElementById(
        'remarksStatusSelect'
    );

    const statuses =
        allowedStatuses[b.status] || [b.status];

    statusSelect.innerHTML = statuses.map(status =>
        `<option value="${status}">${status}</option>`
    ).join('');

    statusSelect.value = b.status;

    document.getElementById('remarksTextarea')
        .value = b.remarks || '';

    openModal('remarksModal');
}

function appendRemarkChip(text) {
    const ta = document.getElementById('remarksTextarea');
    ta.value = ta.value ? `${ta.value} ${text}` : text;
}

document.getElementById('remarksForm')
    .addEventListener('submit', async function (e) {

        e.preventDefault();

        const b = state.bookings.find(
            x => x.id === state.activeRemarksBookingId
        );

        if (!b) return;

        const newStatus = document.getElementById(
            'remarksStatusSelect'
        ).value;

        const newRemarks = document.getElementById(
            'remarksTextarea'
        ).value.trim();

        if (newRemarks.length > 500) {
            showToast(
                'Remarks cannot exceed 500 characters.',
                'info'
            );
            return;
        }

        if (newStatus === 'Cancelled' && !newRemarks) {
            showToast(
                'Please provide a cancellation reason.',
                'info'
            );
            return;
        }

        if (newStatus === 'Confirmed' &&
            b.status === 'Pending') {

            showToast(
                'Verify the deposit before confirming.',
                'info'
            );

            return;
        }

        const submitButton = this.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            await saveAppointmentStatus(
                b.id,
                newStatus,
                newRemarks
            );

            closeModal('remarksModal');

        } catch (error) {
            showToast(error.message, 'info');

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
function renderBookingGroomerOptions(selectedGroomer) {
    const select = document.getElementById('nbGroomer');
    if (!state.groomers.length) {
        select.innerHTML = '<option value="">No groomers added yet</option>';
        select.value = '';
        return;
    }
    select.innerHTML = state.groomers.map(groomer =>
        `<option value="${escapeHTML(groomer)}">${escapeHTML(groomer)}</option>`
    ).join('');
    select.value = state.groomers.includes(selectedGroomer) ? selectedGroomer : state.groomers[0];
}

function openNewBookingModal(prefillTime = '09:00 AM', prefillGroomer = state.groomers[0] || '', prefillDate = null, prefillOwner = '', prefillPhone = '', prefillPet = '', prefillBreed = '') {
    if (!state.groomers.length) {
        showToast('No groomers added yet. Please add a groomer in the Services tab before creating a booking.', 'info');
        return;
    }
    const today = getTodayDateKey();
    if (!prefillDate) prefillDate = state.calendarDate >= today ? state.calendarDate : today;
    if (prefillDate < today) {
        showToast('Appointments cannot be booked on past dates.', 'info');
        return;
    }
    state.bookingCalendarDate = prefillDate;
    document.getElementById('nbTime').value = prefillTime;
    renderBookingGroomerOptions(prefillGroomer);
    document.getElementById('nbDate').value = prefillDate;
    document.getElementById('nbOwner').value = prefillOwner;
    document.getElementById('nbPhone').value = prefillPhone;
    document.getElementById('nbPet').value = prefillPet;
    document.getElementById('nbBreed').value = prefillBreed;
    document.getElementById('nbRemarks').value = '';
    state.bookingStep = 1;
    state.bookingSpecies = 'Dog';
    state.selectedPackageId = null;
    setBookingSpecies('Dog');
    showBookingStep(1);
    openModal('newBookingModal');
}

function setBookingSpecies(species, preferredSize = 'Small') {
    const size = document.getElementById('nbSize');
    const tiers = species === 'Cat'
        ? [['Small', '≤3 kg'], ['Medium', '>3–6 kg'], ['Large', '>6 kg']]
        : [['Small', '≤5 kg'], ['Medium', '6–11 kg'], ['Large', '12–20 kg'], ['X-Large', '20+ kg'], ['XX-Large', '30+ kg']];
    size.replaceChildren(...tiers.map(([key, weight]) => new Option(key + ' (' + weight + ')', key)));
    const value = ({ XL: 'X-Large', XXL: 'XX-Large' })[preferredSize] || preferredSize;
    if (tiers.some(([key]) => key === value)) size.value = value;
    state.bookingSpecies = species;
    document.getElementById('nbSpeciesDog').className = `ff-px-16 ff-py-8 ff-radius-999 ff-fs-12 ff-weight-bold ${species === 'Dog' ? 'ff-bg-primary ff-text-white' : 'ff-bg-slate-100 ff-text-slate-600'}`;
    document.getElementById('nbSpeciesCat').className = `ff-px-16 ff-py-8 ff-radius-999 ff-fs-12 ff-weight-bold ${species === 'Cat' ? 'ff-bg-primary ff-text-white' : 'ff-bg-slate-100 ff-text-slate-600'}`;
    state.selectedPackageId = null;
    renderBookingCatalog();
}

function renderBookingCatalog() {
    const size = document.getElementById('nbSize').value;
    const selectedAddonIds = [...document.querySelectorAll('.booking-addon:checked')].map(input => input.value);
    const packages = state.services.filter(s => s.category === `${state.bookingSpecies} Grooming`);
    document.getElementById('bookingPackageCatalog').innerHTML = packages.map(pkg => `
        <button type="button" onclick="selectBookingPackage('${pkg.id}')"
          class="w-100 text-start ff-radius-12 ff-border ff-px-16 ff-py-12 ff-transition-all ${state.selectedPackageId === pkg.id ? 'ff-border-primary ff-ring-2 ff-ring-primary-a15 ff-bg-blue-50' : 'ff-border-slate-200 ff-hover-border-primary'}">
          <div class="d-flex justify-content-between align-items-start ff-gap-12">
            <div><span class="ff-weight-bold ff-fs-14 ff-text-slate-900">${escapeHTML(pkg.name.replace(state.bookingSpecies + ' ', ''))}</span><p class="ff-fs-11 ff-text-slate-500 ff-mt-2">${escapeHTML(pkg.description)}</p></div>
            <span class="ff-weight-bold ff-fs-14 ff-text-slate-900">₱${(pkg.prices[size] || 0).toLocaleString()}</span>
          </div>
        </button>
      `).join('');

    document.getElementById('bookingAddonCatalog').innerHTML = state.services.filter(s => s.category === 'Other Services').slice(0, 9).map(addon => `
        <label class="d-flex align-items-center justify-content-between ff-gap-8 ff-radius-12 ff-border ff-border-slate-200 ff-px-12 ff-py-8 ff-fs-12 ff-cursor-pointer">
          <span><input type="checkbox" class="booking-addon ff-mr-4" value="${addon.id}" ${selectedAddonIds.includes(addon.id) ? 'checked' : ''} onchange="updateBookingSummary()"> ${escapeHTML(addon.name)}</span>
          <strong>₱${(addon.prices[size] || 0).toLocaleString()}</strong>
        </label>
      `).join('');
    updateBookingSummary();
}

function selectBookingPackage(packageId) {
    state.selectedPackageId = packageId;
    renderBookingCatalog();
}

function getBookingPackage() {
    return state.services.find(s => s.id === state.selectedPackageId);
}

function getBookingAddons() {
    return [...document.querySelectorAll('.booking-addon:checked')].map(input => state.services.find(s => s.id === input.value)).filter(Boolean);
}

function getBookingTotal() {
    const size = document.getElementById('nbSize').value;
    const pkg = getBookingPackage();
    return (pkg?.prices[size] || 0) + getBookingAddons().reduce((sum, addon) => sum + (addon.prices[size] || 0), 0);
}

function getBookingTotalAmount(booking) {
    return Number.isFinite(booking.totalAmount)
        ? booking.totalAmount
        : 0;
}

function getDepositPaidAmount(booking) {
    return Number.isFinite(booking.depositPaid) ? booking.depositPaid : booking.depositStatus === 'Verified' ? booking.depositAmount : 0;
}

function getTotalPaidAmount(booking) {
    return getDepositPaidAmount(booking) + (Number.isFinite(booking.balancePaid) ? booking.balancePaid : 0);
}

function getBookingBalanceDue(booking) {
    if (booking.status === 'Cancelled') return 0;
    return Math.max(0, getBookingTotalAmount(booking) - getTotalPaidAmount(booking));
}

function getBookingDurationMinutes(booking) {
    if (Number.isFinite(booking.durationMinutes)) return booking.durationMinutes;
    const packageService = state.services.find(service =>
        service.category.endsWith('Grooming') && booking.service.startsWith(service.name)
    );
    if (!packageService) return 60;
    const addonNames = booking.service.slice(packageService.name.length).replace(/^\s*\+\s*/, '');
    const addonsDuration = addonNames
        ? addonNames.split(', ').reduce((sum, addonName) => {
            const addon = state.services.find(service => service.category === 'Other Services' && service.name === addonName);
            return sum + (addon?.duration || 0);
        }, 0)
        : 0;
    return (packageService.duration || 60) + addonsDuration;
}

function getSelectedBookingDurationMinutes() {
    const packageService = getBookingPackage();
    return (packageService?.duration || 60) + getBookingAddons().reduce((sum, addon) => sum + (addon.duration || 0), 0);
}

function getTimeMinutes(time) {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time);
    if (!match) return null;
    const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0);
    return hour * 60 + Number(match[2]);
}

function formatTimeFromMinutes(minutes) {
    const normalized = minutes % (24 * 60);
    const hour24 = Math.floor(normalized / 60);
    const hour12 = hour24 % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')} ${hour24 >= 12 ? 'PM' : 'AM'}`;
}

function getBookingCoveringTime(date, time, groomer) {
    const minute = getTimeMinutes(time);
    if (minute === null) return null;
    return state.bookings.find(booking => {
        if (booking.date !== date || booking.groomer !== groomer || booking.status === 'Cancelled') return false;
        const start = getTimeMinutes(booking.time);
        return start !== null && start <= minute && minute < start + getBookingDurationMinutes(booking);
    }) || null;
}

function getCustomerLastVisit(customer) {
    const completedBookings = state.bookings
        .filter(booking => booking.ownerId === customer.id && booking.status === 'Completed')
        .sort((a, b) => getBookingDateTime(b).localeCompare(getBookingDateTime(a)));
    const lastVisit = completedBookings[0];
    return lastVisit
        ? new Date(`${lastVisit.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'No completed visits';
}

function getBookingDateTime(booking) {
    const [clock, period] = booking.time.split(' ');
    const [hour, minute] = clock.split(':').map(Number);
    const hour24 = (hour % 12) + (period === 'PM' ? 12 : 0);
    return `${booking.date}T${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function updateBookingSummary() {
    const pkg = getBookingPackage();
    const addons = getBookingAddons();
    const size = document.getElementById('nbSize').value;
    const date = document.getElementById('nbDate').value;
    const time = document.getElementById('nbTime').value;
    const groomer = document.getElementById('nbGroomer').value;
    const petName = document.getElementById('nbPet').value || '—';
    const breed = document.getElementById('nbBreed').value || 'Mixed Breed';
    const dateText = date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '—';
    const addonNames = addons.length ? addons.map(a => a.name).join(', ') : 'None';
    const packageName = pkg?.name || 'No package selected';
    const total = getBookingTotal();

    document.getElementById('bookingSummaryPreview').innerHTML = `
        <div class="d-flex justify-content-between"><span>Pet</span><strong>${escapeHTML(petName)} (${escapeHTML(breed)} • ${escapeHTML(size)})</strong></div>
        <div class="d-flex justify-content-between"><span>Package</span><strong>${escapeHTML(packageName)}</strong></div>
        <div class="d-flex justify-content-between"><span>Add-ons</span><strong>${escapeHTML(addonNames)}</strong></div>
        <div class="d-flex justify-content-between"><span>Schedule</span><strong>${escapeHTML(dateText)}, ${escapeHTML(time)}</strong></div>
        <div class="d-flex justify-content-between"><span>Groomer</span><strong>${escapeHTML(groomer || '—')}</strong></div>
        <div class="d-flex justify-content-between ff-border-top ff-border-slate-200 ff-pt-8 ff-mt-8"><span>Total</span><strong>₱${total.toLocaleString()}</strong></div>
      `;
    document.getElementById('bookingFinalSummary').innerHTML = `
        <div><p class="ff-text-slate-500">Pet</p><strong>${escapeHTML(petName)} (${escapeHTML(breed)})</strong></div>
        <div><p class="ff-text-slate-500">Size</p><strong>${escapeHTML(size)}</strong></div>
        <div><p class="ff-text-slate-500">Package</p><strong>${escapeHTML(packageName)}</strong></div>
        <div><p class="ff-text-slate-500">Add-ons</p><strong>${escapeHTML(addonNames)}</strong></div>
        <div><p class="ff-text-slate-500">Schedule</p><strong>${escapeHTML(dateText)}, ${escapeHTML(time)}</strong></div>
        <div><p class="ff-text-slate-500">Groomer</p><strong>${escapeHTML(groomer || '—')}</strong></div>
        <div class="ff-md-col-span-2 ff-border-top ff-border-slate-200 ff-pt-12 d-flex justify-content-between"><span class="ff-weight-bold">Total Amount</span><strong class="ff-fs-18">₱${total.toLocaleString()}</strong></div>
      `;
}

function showBookingStep(step) {
    state.bookingStep = step;
    ['bookingStep1', 'bookingStep2', 'bookingStep3'].forEach((id, index) => document.getElementById(id).classList.toggle('d-none', index + 1 !== step));
    for (let i = 1; i <= 3; i++) {
        const indicator = document.getElementById(`bookingStepIndicator${i}`);
        const isReached = i <= step;
        indicator.className = isReached
            ? 'd-flex align-items-center ff-gap-8 ff-radius-12 ff-bg-primary ff-text-white ff-px-12 ff-py-10 ff-fs-12 ff-weight-bold'
            : 'd-flex align-items-center ff-gap-8 ff-radius-12 ff-bg-slate-100 ff-text-muted ff-px-12 ff-py-10 ff-fs-12 ff-weight-bold';
        indicator.querySelector('span').className = `ff-w-28px ff-h-28px ff-radius-999 d-flex align-items-center justify-content-center ${isReached ? 'ff-bg-white-a20 ff-text-white' : 'ff-bg-white ff-text-primary'}`;
    }
    document.getElementById('bookingBackBtn').classList.toggle('d-none', step === 1);
    document.getElementById('bookingNextBtn').classList.toggle('d-none', step === 3);
    document.getElementById('bookingConfirmBtn').classList.toggle('d-none', step !== 3);
    if (step === 2) {
        renderBookingCalendar();
        refreshBookingTimeSlots();
    }
    updateBookingSummary();
}

function changeBookingStep(direction) {
    if (direction > 0 && state.bookingStep === 1) {
        if (!document.getElementById('nbOwner').value.trim() || !document.getElementById('nbPhone').value.trim() || !document.getElementById('nbPet').value.trim()) {
            showToast('Please complete the pet owner and pet details.', 'info');
            return;
        }
        const contactError = getBookingContactValidationError();
        if (contactError) {
            showToast(contactError, 'info');
            return;
        }
        if (!getBookingPackage()) {
            showToast('Please select a grooming package.', 'info');
            return;
        }
    }
    if (direction > 0 && state.bookingStep === 2) {
        const date = document.getElementById('nbDate').value;
        const time = document.getElementById('nbTime').value;
        const groomer = document.getElementById('nbGroomer').value;
        if (!groomer) {
            showToast('No groomers added yet. Please add a groomer before booking.', 'info');
            return;
        }
        if (!time || isBookingTimeUnavailable(date, time, groomer)) {
            showToast('Please select an available time slot.', 'info');
            return;
        }
    }
    showBookingStep(Math.max(1, Math.min(3, state.bookingStep + direction)));
}

function getBookingContactValidationError() {
    const ownerName = document.getElementById('nbOwner').value.trim();
    const petName = document.getElementById('nbPet').value.trim();
    const phone = document.getElementById('nbPhone').value.trim();
    if (/\d/.test(ownerName) || /\d/.test(petName)) {
        return 'Owner and pet names cannot contain numbers.';
    }
    if (/[a-z]/i.test(phone)) {
        return 'Contact number cannot contain letters.';
    }
    return '';
}

function renderBookingCalendar() {
    const selected = new Date(`${state.bookingCalendarDate}T12:00:00`);
    const monthStart = new Date(selected.getFullYear(), selected.getMonth(), 1);
    const gridStart = new Date(monthStart);
    gridStart.setDate(monthStart.getDate() - monthStart.getDay());
    const pad = value => String(value).padStart(2, '0');
    const toKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    document.getElementById('bookingCalendarTitle').textContent = selected.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    document.getElementById('bookingCalendarGrid').innerHTML = `
        <div class="d-grid ff-grid-cols-7 ff-fs-10 ff-text-slate-400 ff-weight-semibold ff-mb-4">
          ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `<div>${day}</div>`).join('')}
        </div>
        <div class="d-grid ff-grid-cols-7 ff-gap-y-4">
          ${Array.from({ length: 42 }, (_, index) => {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + index);
        const key = toKey(date);
        const isSelected = key === state.bookingCalendarDate;
        const inMonth = date.getMonth() === selected.getMonth();
        const isPast = key < getTodayDateKey();
        return `
              <button type="button" onclick="selectBookingDate('${key}')" ${isPast ? 'disabled title="Past dates are unavailable."' : ''}
                class="mx-auto ff-w-32px ff-h-32px ff-radius-999 ff-fs-12 ff-weight-semibold ${isSelected ? 'ff-bg-primary ff-text-white' : isPast || !inMonth ? 'ff-text-slate-300 ff-cursor-disabled' : 'ff-text-slate-700 ff-hover-bg-slate-100'}">
                ${date.getDate()}
              </button>
            `;
    }).join('')}
        </div>
      `;
}

function selectBookingDate(dateKey) {
    if (dateKey < getTodayDateKey()) {
        showToast('Appointments cannot be booked on past dates.', 'info');
        return;
    }
    state.bookingCalendarDate = dateKey;
    document.getElementById('nbDate').value = dateKey;
    renderBookingCalendar();
    refreshBookingTimeSlots();
}

function navigateBookingCalendar(direction) {
    const date = new Date(`${state.bookingCalendarDate}T12:00:00`);
    date.setMonth(date.getMonth() + direction);
    state.bookingCalendarDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    document.getElementById('nbDate').value = state.bookingCalendarDate;
    renderBookingCalendar();
    refreshBookingTimeSlots();
}

function isBookingTimeUnavailable(date, time, groomer) {
    const start = getTimeMinutes(time);
    if (!date || !groomer || start === null || date < getTodayDateKey()) return true;
    if (date === getTodayDateKey()) {
        const now = new Date();
        if (start <= now.getHours() * 60 + now.getMinutes()) return true;
    }
    const end = start + getSelectedBookingDurationMinutes();
    return state.bookings.some(booking => {
        if (booking.date !== date || booking.groomer !== groomer || booking.status === 'Cancelled') return false;
        const bookedStart = getTimeMinutes(booking.time);
        if (bookedStart === null) return true;
        const bookedEnd = bookedStart + getBookingDurationMinutes(booking);
        return start < bookedEnd && end > bookedStart;
    });
}

function refreshBookingTimeSlots() {
    const date = document.getElementById('nbDate').value;
    const groomer = document.getElementById('nbGroomer').value;
    const timeInput = document.getElementById('nbTime');
    if (timeInput.value && isBookingTimeUnavailable(date, timeInput.value, groomer)) {
        timeInput.value = '';
    }
    document.querySelectorAll('.booking-time-btn').forEach(button => {
        const time = button.dataset.bookingTime;
        const unavailable = isBookingTimeUnavailable(date, time, groomer);
        const active = timeInput.value === time;
        button.disabled = unavailable;
        button.title = unavailable ? 'This time is in the past or conflicts with another appointment for this groomer.' : '';
        button.className = `booking-time-btn ff-radius-999 ff-border ff-px-8 ff-py-8 ff-fs-11 ff-weight-semibold ${unavailable
            ? 'ff-bg-slate-100 ff-text-slate-400 ff-border-slate-200 ff-cursor-disabled'
            : active
                ? 'ff-bg-primary ff-text-white ff-border-primary'
                : 'ff-bg-white ff-text-slate-700 ff-border-slate-300'
            }`;
    });
    updateBookingSummary();
}

function selectBookingTime(time) {
    const date = document.getElementById('nbDate').value;
    const groomer = document.getElementById('nbGroomer').value;
    if (isBookingTimeUnavailable(date, time, groomer)) {
        refreshBookingTimeSlots();
        showToast('That time slot is already booked. Please choose another.', 'info');
        return;
    }
    document.getElementById('nbTime').value = time;
    refreshBookingTimeSlots();
}

document.getElementById('newBookingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!state.groomers.length) {
        showToast('No groomers added yet. Please add a groomer before creating a booking.', 'info');
        return;
    }
    const ownerName = document.getElementById('nbOwner').value.trim();
    const phone = document.getElementById('nbPhone').value.trim();
    const petName = document.getElementById('nbPet').value.trim();
    if (!ownerName || !phone || !petName) {
        showToast('Please complete the pet owner and pet details.', 'info');
        return;
    }
    const contactError = getBookingContactValidationError();
    if (contactError) {
        showToast(contactError, 'info');
        return;
    }
    const groomer = document.getElementById('nbGroomer').value;
    const date = document.getElementById('nbDate').value;
    const time = document.getElementById('nbTime').value;
    if (!groomer || !time || isBookingTimeUnavailable(date, time, groomer)) {
        refreshBookingTimeSlots();
        showToast('Please select an available time slot.', 'info');
        return;
    }
    if (!getBookingPackage()) {
        showToast('Please select a grooming package.', 'info');
        return;
    }
    const newId = `FF-${1041 + state.bookings.length}`;
    const breed = document.getElementById('nbBreed').value.trim() || 'Mixed Breed';
    const size = document.getElementById('nbSize').value;
    const pkg = getBookingPackage();
    const addons = getBookingAddons();
    const service = pkg ? `${pkg.name}${addons.length ? ` + ${addons.map(a => a.name).join(', ')}` : ''}` : 'Grooming Appointment';
    const remarks = document.getElementById('nbRemarks').value.trim() || 'Created by Admin via dashboard.';

    const initialStatus = 'Confirmed';
    const calculatedDeposit = 0;
    let customer = state.customers.find(existing =>
        existing.name.toLowerCase() === ownerName.toLowerCase() || existing.phone === phone
    );
    if (!customer) {
        customer = {
            localOnly: true,
            id: `CUST-${String(state.customers.length + 1).padStart(2, '0')}`,
            name: ownerName,
            email: '',
            phone,
            totalBookings: 0,
            lastVisit: '',
            pets: []
        };
        state.customers.push(customer);
    }
    if (!customer.pets.some(pet => pet.name.toLowerCase() === petName.toLowerCase())) {
        customer.pets.push({
            name: petName,
            species: state.bookingSpecies,
            breed,
            weight: `— (${size})`,
            age: 'Not provided',
            temperament: 'No notes provided.',
            allergies: 'No known allergies recorded.',
            vaccines: 'Not provided'
        });
    }

    state.bookings.unshift({
        localOnly: true,
        localPet: customer.pets.find(p => p.name === petName && !p.id),
        id: newId,
        date,
        time,
        ownerId: customer.id,
        ownerName,
        phone,
        petName,
        breed,
        size,
        service,
        totalAmount: getBookingTotal(),
        durationMinutes: getSelectedBookingDurationMinutes(),
        groomer,
        depositStatus: 'No Deposit',
        depositAmount: calculatedDeposit,
        depositPaid: 0,
        balancePaid: 0,
        receiptRef: '—',
        status: initialStatus,
        remarks
    });

    state.activityLog.unshift({
        time: 'Just now',
        text: `New booking ${newId} created for ${petName} (${ownerName}) at ${time}.`,
        type: 'new'
    });

    closeModal('newBookingModal');
    showToast(`Booking ${newId} created for ${petName} locally!`, 'success');
    state.calendarDate = date;
    state.calendarView = 'Month';
    switchTab('calendar');
});

document.getElementById('newServiceForm')
    .addEventListener('submit', async function (e) {

        e.preventDefault();

        const serviceId =
            document.getElementById('nsServiceId').value;

        const serviceName =
            document.getElementById('nsName').value.trim();

        const category =
            document.getElementById('nsCategory').value;

        if (!serviceName) {
            showToast('Enter a service name.', 'info');
            return;
        }

        let serviceType = 'Package';
        let petType = 'Dog';

        switch (category) {
            case 'Dog Grooming':
                serviceType = 'Package';
                petType = 'Dog';
                break;

            case 'Cat Grooming':
                serviceType = 'Package';
                petType = 'Cat';
                break;

            case 'Dog AddOn':
                serviceType = 'AddOn';
                petType = 'Dog';
                break;

            case 'Cat AddOn':
                serviceType = 'AddOn';
                petType = 'Cat';
                break;

            case 'Other Services':
                serviceType = 'AddOn';
                petType = 'Both';
                break;

            default:
                showToast('Invalid service category.', 'info');
                return;
        }

        const data = {
            ServiceId: serviceId,
            ServiceName: serviceName,
            ServiceType: serviceType,
            PetType: petType,
            SmallPrice: document.getElementById('nsPriceS').value,
            MediumPrice: document.getElementById('nsPriceM').value,
            LargePrice: document.getElementById('nsPriceL').value,
            XLPrice: document.getElementById('nsPriceXL').value,
            XXLPrice: document.getElementById('nsPriceXXL').value
        };

        if (petType === 'Cat') {
            data.XLPrice = '';
            data.XXLPrice = '';
        }

        const priceValues = [
            data.SmallPrice,
            data.MediumPrice,
            data.LargePrice,
            data.XLPrice,
            data.XXLPrice
        ];

        if (priceValues.every(price => price === '')) {
            showToast('Enter at least one price.', 'info');
            return;
        }

        if (priceValues.some(price =>
            price !== '' &&
            (!Number.isFinite(Number(price)) ||
                Number(price) <= 0)
        )) {
            showToast('Prices must be greater than zero.', 'info');
            return;
        }

        const submitButton =
            this.querySelector('button[type="submit"]');

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            const response = await postAdminForm(
                '/GroomingService/Save',
                data
            );

            const result = await response.json();

            if (!result.success) {
                throw new Error(
                    result.message || 'Unable to save service.'
                );
            }

            closeModal('newServiceModal');

            await loadDashboardData();

            showToast(result.message, 'success');

        } catch (error) {
            showToast(error.message, 'info');

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
function openCalendarEventModal(bookingId) {
    const b = state.bookings.find(
        x => x.id === bookingId
    );

    if (!b) return;

    document.getElementById(
        'calEvBadge'
    ).textContent = b.status;

    document.getElementById(
        'calEvBadge'
    ).className =
        `d-inline-block ff-fs-11 ff-weight-bold
         ff-px-10 ff-py-2 ff-radius-999 ff-border
         ff-mb-4 ${getStatusBadgeClasses(b.status)}`;

    document.getElementById(
        'calEvPetOwner'
    ).textContent = `${b.petName} (${b.ownerName})`;

    document.getElementById(
        'calEvTimeGroomer'
    ).textContent = `${b.date} • ${b.time} • ${b.groomer}`;

    document.getElementById(
        'calEvService'
    ).textContent = b.service;

    document.getElementById(
        'calEvDeposit'
    ).textContent = b.paymentVerified
            ? 'Verified'
            : 'Not verified';

    document.getElementById(
        'calEvBalance'
    ).textContent = Number.isFinite(b.totalAmount)
            ? `Service total: ₱${b.totalAmount.toLocaleString()}`
            : 'Not recorded';

    document.getElementById(
        'calEvRemarks'
    ).textContent = b.remarks || 'No remarks yet.';

    const confirmButton = document.getElementById(
        'calQuickConfirmBtn'
    );

    const completeButton = document.getElementById(
        'calQuickCompleteBtn'
    );

    const remarksButton = document.getElementById(
        'calQuickRemarksBtn'
    );

    confirmButton.classList.toggle(
        'd-none',
        b.status !== 'Pending'
    );

    confirmButton.textContent = 'Verify Deposit';

    confirmButton.onclick = () => {
        closeModal('calendarEventModal');
        openReceiptModal(b.id);
    };

    completeButton.classList.toggle(
        'd-none',
        b.status !== 'Confirmed' &&
        b.status !== 'In Progress'
    );

    completeButton.textContent =
        b.status === 'Confirmed'
            ? 'Start Grooming'
            : 'Complete Grooming';

    completeButton.onclick = () => {
        closeModal('calendarEventModal');

        changeBookingStatus(
            b.id,
            b.status === 'Confirmed'
                ? 'In Progress'
                : 'Completed'
        );
    };

    remarksButton.onclick = () => {
        closeModal('calendarEventModal');
        openRemarksModal(b.id);
    };

    openModal('calendarEventModal');
}
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    const bg = type === 'success' ? 'ff-bg-deep-green ff-text-white' : 'ff-bg-slate-900 ff-text-white';
    toast.className = `${bg} ff-px-16 ff-py-12 ff-radius-16 ff-shadow-lg ff-fs-12 ff-weight-semibold d-flex align-items-center ff-gap-8 fade-in ff-pointer-auto`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : 'ⓘ'}</span><span>${escapeHTML(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}

document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

const searchInput = document.getElementById('globalSearchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    const searching = !!state.searchQuery.trim();
    clearSearchBtn.classList.toggle('d-none', !searching);
    if (searching && state.activeTab !== 'bookings') {
        state.activeTab = 'customers';
        state.selectedCustomerId = null;
    }
    if (searching && state.activeTab === 'bookings') {
        state.historyPet = null;
        state.bookingsFilter = 'All';
        state.bookingsDateFilter = 'All Dates';
    }
    renderActiveTab();
});
clearSearchBtn.addEventListener('click', () => {
    state.searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.classList.add('d-none');
    renderActiveTab();
});

document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('ff-sidebar-offscreen');
    document.getElementById('sidebarBackdrop').classList.remove('d-none');
});
document.getElementById('sidebarBackdrop').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('ff-sidebar-offscreen');
    document.getElementById('sidebarBackdrop').classList.add('d-none');
});

let refreshPending = false;
let refreshTimer;
function requestRefresh() {
    refreshPending = true;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
        if (refreshPending && canRefresh()) loadDashboardData(true);
    }, 250);
}
loadDashboardData();
const updates = new EventSource('/Admin/DashboardEvents');
updates.onmessage = requestRefresh;
updates.onerror = () => { syncLabel.textContent = 'Reconnecting…'; };
document.addEventListener('visibilitychange', requestRefresh);
// Retry deferred changes after a modal closes. Periodically reconcile external DB edits.
setInterval(() => {
    if (refreshPending && canRefresh()) requestRefresh();
}, 2000);
setInterval(requestRefresh, 60000);
