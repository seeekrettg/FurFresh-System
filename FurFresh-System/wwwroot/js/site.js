(() => {
    // Shared modal helpers
    const dialog = (id = '') => {
        const el = document.getElementById(id);
        return el instanceof HTMLDialogElement ? el : null;
    };

    /**
     * @param {Element} root
     * @param {string} selector
     * @param {string} [value]
     */
    const setText = (root, selector, value = '') => {
        const el = root.querySelector(selector);
        if (el) el.textContent = value;
    };

    /**
     * @param {Element} root
     * @param {string} selector
     */
    const setValue = (root, selector, value = '') => {
        const el = root.querySelector(selector);

        if (
            el instanceof HTMLInputElement ||
            el instanceof HTMLTextAreaElement ||
            el instanceof HTMLSelectElement
        ) {
            el.value = value;
        }
    };

    document.addEventListener('click', e => {

        if (!(e.target instanceof Element)) return;

        const target = e.target;

        // Close modal
        if (target.closest('[data-close-modal]')) {
            target.closest('dialog')?.close();
            return;
        }

        if (target instanceof HTMLDialogElement && target.open) {
            target.close();
            return;
        }

        // Open modal
        const opener = target.closest('[data-open-modal]');

        if (opener instanceof HTMLElement) {
            dialog(opener.dataset.openModal)?.showModal();
            return;
        }

        // Pet modal
        const pet = target.closest('[data-pet-modal]');

        if (pet instanceof HTMLElement) {

            const m = dialog('petFormModal');

            if (!m) return;

            const d = pet.dataset;

            setText(
                m,
                '[data-pet-title]',
                d.id ? 'Edit Pet Details' : 'Add Pet'
            );

            setText(
                m,
                '[data-pet-sub]',
                d.id
                    ? 'Update the information FurFresh uses for grooming.'
                    : 'Create a pet profile to use when booking.'
            );

            setValue(m, "[name='Id']", d.id);
            setValue(m, "[name='Name']", d.name);
            setValue(m, "[name='Breed']", d.breed);

            m.querySelectorAll('input[type=radio]').forEach(input => {

                if (!(input instanceof HTMLInputElement)) return;

                if (input.name === 'Species') {
                    input.checked =
                        input.value === (d.species || 'Dog');
                }

                if (input.name === 'Size') {
                    input.checked =
                        input.value === (d.size || 'Small');
                }
            });

            const remove = m.querySelector('[data-pet-remove]');

            if (remove instanceof HTMLElement) {
                remove.hidden = !d.id;
            }

            m.showModal();
            return;
        }

        // Booking details modal
        const details = target.closest('[data-booking-details]');

        if (details instanceof HTMLElement) {

            const m = dialog('bookingDetailsModal');

            if (!m) return;

            const d = details.dataset;

            setText(
                m,
                '[data-bd-status]',
                d.status || 'Pending Verification'
            );

            setText(m, '[data-bd-pet]', d.pet);
            setText(m, '[data-bd-meta]', d.meta);

            // Booking status
            const status = m.querySelector('[data-bd-status]');

            if (status) {

                status.className = 'ff-modal__status';

                if (d.status === 'Confirmed') {
                    status.classList.add('is-confirmed');
                }

                if (d.status === 'Completed') {
                    status.classList.add('is-completed');
                }
            }

            // Payment breakdown
            const box =
                m.querySelector('[data-bd-breakdown]') ||
                m.querySelector('.ff-modal__box');

            if (box) {

                box.replaceChildren();

                (d.breakdown || '')
                    .split('|')
                    .filter(Boolean)
                    .forEach(part => {

                        const sep = part.startsWith('sep:');

                        const raw = sep
                            ? part.slice(4)
                            : part;

                        const i = raw.lastIndexOf(':');

                        const row = document.createElement('div');

                        row.className =
                            'ff-modal__row' +
                            (sep ? ' ff-modal__row--sep' : '');

                        const label = document.createElement('span');

                        label.textContent =
                            i < 0 ? raw : raw.slice(0, i);

                        const value = document.createElement('strong');

                        value.textContent =
                            i < 0 ? '' : raw.slice(i + 1);

                        row.append(label, value);
                        box.append(row);
                    });
            }

            showPaymentProof(
                m.querySelector('.proof-preview'),
                m.querySelector('[data-bd-proof-file]'),
                d.proofUrl
            );

            setText(
                m,
                '[data-bd-proof-ref]',
                d.ref
                    ? 'GCash reference number: ' + d.ref
                    : 'No reference number'
            );

            if (!m.open) {
                m.showModal();
            }

            return;
        }

        // Cancellation modal
        const cancel = target.closest('[data-cancel-booking]');

        if (cancel instanceof HTMLElement) {

            const m = dialog('cancelBookingModal');

            if (!m) return;

            const d = cancel.dataset;

            m.querySelector('form')?.reset();

            setValue(m, '[data-cb-id]', d.id);

            setText(
                m,
                '[data-cb-code]',
                d.code || d.id
            );

            setText(m, '[data-cb-pet]', d.pet);
            setText(m, '[data-cb-schedule]', d.schedule);

            m.showModal();

            return;
        }

        // Reschedule modal
        const reschedule = target.closest('[data-reschedule-booking]');

        if (reschedule instanceof HTMLElement) {

            const m = dialog('rescheduleModal');

            if (!m) return;

            m.querySelector('form')?.reset();

            setValue(
                m,
                '[data-rs-id]',
                reschedule.dataset.id
            );

            setText(
                m,
                '[data-rs-pet]',
                reschedule.dataset.pet
            );

            setText(
                m,
                '[data-rs-current]',
                reschedule.dataset.current
            );

            m.showModal();

            m.dispatchEvent(
                new Event('ff-reschedule-open')
            );
        }
    });

    // Dynamic rescheduling calendar
    const m = dialog('rescheduleModal');

    if (!m) return;

    const month = m.querySelector('[data-rs-month]');
    const days = m.querySelector('[data-rs-days]');
    const date = m.querySelector('[data-rs-date]');

    if (
        !month ||
        !days ||
        !(date instanceof HTMLInputElement)
    ) return;

    // Philippine local date
    const today = () => {

        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Manila',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());

        const y = parts.find(p => p.type === 'year')?.value;
        const mo = parts.find(p => p.type === 'month')?.value;
        const d = parts.find(p => p.type === 'day')?.value;

        return `${y}-${mo}-${d}`;
    };

    let selected = today();
    let year = Number(selected.slice(0, 4));
    let mon = Number(selected.slice(5, 7)) - 1;
    let request = 0;

    const radios = () =>
        Array.from(
            m.querySelectorAll('input[name="NewTimeSlot"]')
        ).filter(el => el instanceof HTMLInputElement);

    const submit = m.querySelector('button[type=submit]');

    const message = document.createElement('small');

    message.setAttribute('role', 'status');

    date.after(message);

    // Retrieve available appointment times
    const refresh = async () => {

        const token = ++request;

        if (submit instanceof HTMLButtonElement) {
            submit.disabled = true;
        }

        radios().forEach(r => {

            r.checked = false;
            r.disabled = true;

            r.closest('label')
                ?.classList.add('is-unavailable');
        });

        message.textContent = 'Loading available times...';

        try {

            const response = await fetch(
                '/Portal/GetAvailableSlots?date=' +
                encodeURIComponent(selected)
            );

            if (!response.ok) {
                throw new Error('Unavailable');
            }

            const slots = await response.json();

            if (token !== request) return;

            radios().forEach(r => {

                const match = slots.find(
                    (s = {
                        value: '',
                        label: '',
                        available: false
                    }) =>

                        s.label
                            .toUpperCase()
                            .replace(/^0/, '') ===

                        r.value
                            .toUpperCase()
                            .replace(/^0/, '') ||

                        s.value === r.value
                );

                r.disabled = !match?.available;

                r.closest('label')
                    ?.classList.toggle(
                        'is-unavailable',
                        r.disabled
                    );
            });

            message.textContent =
                radios().some(r => !r.disabled)
                    ? 'Select an available time.'
                    : 'No available times for this date.';

        } catch {

            if (token === request) {
                message.textContent =
                    'Could not load available times. Please try again.';
            }
        }
    };

    // Render calendar
    const render = () => {

        month.textContent =
            new Date(year, mon, 1)
                .toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric'
                });

        days.replaceChildren();

        // Days of the week
        [
            'Sun',
            'Mon',
            'Tue',
            'Wed',
            'Thu',
            'Fri',
            'Sat'
        ].forEach(d => {

            const el = document.createElement('span');

            el.className = 'ff-cal__dow';
            el.textContent = d;

            days.append(el);
        });

        // Empty calendar cells
        for (
            let i = 0;
            i < new Date(year, mon, 1).getDay();
            i++
        ) {
            days.append(document.createElement('span'));
        }

        // Calendar dates
        for (
            let day = 1;
            day <= new Date(year, mon + 1, 0).getDate();
            day++
        ) {

            const iso =
                `${year}-` +
                `${String(mon + 1).padStart(2, '0')}-` +
                `${String(day).padStart(2, '0')}`;

            const b = document.createElement('button');

            b.type = 'button';

            b.className =
                'ff-cal__day' +
                (iso === selected ? ' is-selected' : '');

            b.textContent = String(day);

            // Disable past dates
            b.disabled = iso < today();

            b.onclick = () => {

                selected = iso;
                date.value = iso;

                render();

                void refresh();
            };

            days.append(b);
        }
    };

    // Previous month
    m.querySelector('[data-rs-prev]')
        ?.addEventListener('click', () => {

            if (--mon < 0) {
                mon = 11;
                year--;
            }

            render();
        });

    // Next month
    m.querySelector('[data-rs-next]')
        ?.addEventListener('click', () => {

            if (++mon > 11) {
                mon = 0;
                year++;
            }

            render();
        });

    // Enable submission when a valid time is selected
    m.addEventListener('change', () => {

        if (submit instanceof HTMLButtonElement) {

            submit.disabled =
                !radios().some(r => r.checked && !r.disabled);
        }
    });

    // Initialize reschedule modal
    m.addEventListener('ff-reschedule-open', () => {

        selected = today();

        year = Number(selected.slice(0, 4));

        mon = Number(selected.slice(5, 7)) - 1;

        date.value = selected;

        render();

        void refresh();
    });

})();
// A receipt can be enlarged only after its image has loaded successfully.
async function showPaymentProof(button, message, url) {
    button.hidden = button.disabled = true;
    button.replaceChildren();
    button.onclick = null;
    message.textContent = url ? 'Loading image…' : 'No payment proof uploaded.';
    if (!url) return;

    const image = new Image();
    image.alt = 'Proof of payment';
    button.append(image);
    image.src = url;
    try {
        await image.decode();
    } catch {
        if (button.contains(image)) {
            button.replaceChildren();
            message.textContent = 'Payment image unavailable.';
        }
        return;
    }
    if (!button.contains(image)) return;
    message.textContent = '';
    button.hidden = button.disabled = false;
    button.onclick = () => {
        // Move the decoded image instead of navigating or requesting it again.
        const viewer = document.createElement('dialog');
        viewer.className = 'proof-viewer';
        viewer.setAttribute('aria-label', 'Proof of payment');
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = '×';
        close.setAttribute('aria-label', 'Close image');
        close.onclick = () => viewer.close();
        viewer.append(image, close);
        viewer.onclose = () => {
            if (!button.disabled && !button.firstChild) button.append(image);
            viewer.remove();
        };
        document.body.append(viewer);
        viewer.showModal();
    };
}

(() => {
    const form = document.getElementById('confirmBooking');
    if (!form) return;

    const proof = form.querySelector('#proof');
    const preview = form.querySelector('.proof-preview');
    const submit = form.querySelector('[type="submit"]');
    const error = form.querySelector('#bookingError');
    const proofError = form.querySelector('#proofError');
    const reference = form.querySelector('#reference');
    let sending = false;
    let validFile = null;

    function updateSubmit() {
        submit.disabled = sending || !validFile || validFile !== proof.files[0] || !reference.value.trim();
    }

    async function checkProof() {
        const file = proof.files[0];
        validFile = null;
        preview.replaceChildren();
        preview.hidden = preview.disabled = true;
        updateSubmit();
        proofError.textContent = '';
        if (!file) return;
        if (!/\.(jpe?g|png)$/i.test(file.name) || !file.size || file.size > 5 * 1024 * 1024) {
            proofError.textContent = 'Select a JPG or PNG image up to 5 MB.';
            return;
        }
        // Check the same file signatures as the server, independently of the preview.
        const signature = /\.png$/i.test(file.name)
            ? [137, 80, 78, 71, 13, 10, 26, 10]
            : [255, 216, 255];
        try {
            const bytes = new Uint8Array(await file.slice(0, signature.length).arrayBuffer());
            if (file !== proof.files[0]) return;
            if (!signature.every((byte, index) => bytes[index] === byte)) {
                proofError.textContent = 'Invalid image. Select a JPG or PNG file.';
                return;
            }
        } catch {
            if (file === proof.files[0]) proofError.textContent = 'Cannot read the image. Select it again.';
            return;
        }
        validFile = file;
        updateSubmit();

        let url;
        try {
            url = URL.createObjectURL(file);
            await showPaymentProof(preview, proofError, url);
        } catch {
            if (file === proof.files[0]) proofError.textContent = 'Preview unavailable. You can still submit.';
        } finally {
            if (url) URL.revokeObjectURL(url);
        }
    }

    reference.addEventListener('input', updateSubmit);
    reference.addEventListener('change', updateSubmit);
    proof.addEventListener('change', checkProof);
    checkProof();
    window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        sending = false;
        checkProof();
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        updateSubmit();
        if (submit.disabled || !proof.files.length) return;
        sending = true;
        updateSubmit();
        error.hidden = true;
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                body: new FormData(form),
                redirect: 'manual'
            });
            const result = await response.json().catch(() => null);
            if (response.ok && result?.redirect) {
                location.assign(result.redirect);
                return;
            }
            error.textContent = result?.message || 'Could not confirm the booking. Check My Bookings before retrying.';
        } catch {
            error.textContent = 'Cannot reach the server. Reconnect and check My Bookings before retrying.';
        }
        error.hidden = false;
        sending = false;
        updateSubmit();
    });
})();
