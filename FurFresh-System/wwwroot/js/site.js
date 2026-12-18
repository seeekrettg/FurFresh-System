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

            // Payment proof
            const wrap = m.querySelector('[data-bd-proof-wrap]');
            const img = m.querySelector('[data-bd-proof-img]');

            if (wrap instanceof HTMLElement) {
                wrap.hidden = false;
                wrap.style.display = 'flex';
            }

            if (img instanceof HTMLImageElement) {

                img.removeAttribute('src');
                img.hidden = true;
                img.style.display = 'none';

                if (
                    d.proofUrl &&
                    d.proofUrl.startsWith('/Portal/')
                ) {
                    img.src = d.proofUrl;
                    img.hidden = false;
                    img.style.display = '';
                }
            }

            setText(
                m,
                '[data-bd-proof-file]',
                d.proofUrl
                    ? 'Payment proof submitted'
                    : 'No payment proof uploaded'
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