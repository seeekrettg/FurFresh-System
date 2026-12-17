// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
        closeBtn.closest("dialog")?.close();
        return;
    }

    if (e.target instanceof HTMLDialogElement && e.target.open) {
        e.target.close();
        return;
    }

    const openId = e.target.closest("[data-open-modal]")?.dataset.openModal;
    if (openId) {
        document.getElementById(openId)?.showModal();
        return;
    }

    const petBtn = e.target.closest("[data-pet-modal]");
    if (petBtn) {
        const modal = document.getElementById("petFormModal");
        if (!modal) return;
        const isEdit = Boolean(petBtn.dataset.id);
        modal.querySelector("[data-pet-title]").textContent = isEdit ? "Edit Pet Details" : "Add Pet";
        modal.querySelector("[data-pet-sub]").textContent = isEdit
            ? "Update the information FurFresh uses for grooming."
            : "Create a pet profile to use when booking.";
        modal.querySelector("[name='Id']").value = petBtn.dataset.id || "";
        modal.querySelector("[name='Name']").value = petBtn.dataset.name || "";
        modal.querySelector("[name='Breed']").value = petBtn.dataset.breed || "";

        const species = petBtn.dataset.species || "Dog";
        const size = petBtn.dataset.size || "Small";
        const speciesInput = modal.querySelector(`[name='Species'][value='${species}']`);
        const sizeInput = modal.querySelector(`[name='Size'][value='${size}']`);
        if (speciesInput) speciesInput.checked = true;
        if (sizeInput) sizeInput.checked = true;

        const removeBtn = modal.querySelector("[data-pet-remove]");
        if (removeBtn) removeBtn.hidden = !isEdit;
        modal.showModal();
        return;
    }

    const detailsBtn = e.target.closest("[data-booking-details]");
    if (detailsBtn) {
        const modal = document.getElementById("bookingDetailsModal");
        if (!modal) return;

        const status = detailsBtn.dataset.status || "";
        const isRejected = status === "Deposit Proof Rejected";

        modal.querySelector("[data-bd-status]").textContent = status;
        modal.querySelector("[data-bd-pet]").textContent = detailsBtn.dataset.pet || "";
        modal.querySelector("[data-bd-meta]").textContent = detailsBtn.dataset.meta || "";

        const box = modal.querySelector("[data-bd-breakdown]");
        box.innerHTML = "";
        (detailsBtn.dataset.breakdown || "").split("|").filter(Boolean).forEach((entry) => {
            const sep = entry.startsWith("sep:");
            const raw = sep ? entry.slice(4) : entry;
            const splitAt = raw.lastIndexOf(":");
            const row = document.createElement("div");
            row.className = sep ? "ff-modal__row ff-modal__row--sep" : "ff-modal__row";
            const label = document.createElement("span");
            label.textContent = raw.slice(0, splitAt);
            const value = document.createElement("strong");
            value.textContent = raw.slice(splitAt + 1);
            row.append(label, value);
            box.appendChild(row);
        });

        modal.querySelector("[data-bd-proof-view]").hidden = isRejected;
        modal.querySelector("[data-bd-close-foot]").hidden = isRejected;
        modal.querySelector("[data-bd-reject-form]").hidden = !isRejected;

        if (isRejected) {
            modal.querySelector("[data-bd-id]").value = detailsBtn.dataset.id || "";
            modal.querySelector("[data-bd-reason]").textContent = detailsBtn.dataset.reason || "";
            modal.querySelector("#resubmitGcashRef").value = detailsBtn.dataset.ref || "";
        } else {
            modal.querySelector("[data-bd-filename]").textContent = detailsBtn.dataset.filename || "";
            modal.querySelector("[data-bd-ref]").textContent = detailsBtn.dataset.ref
                ? `GCash reference number: ${detailsBtn.dataset.ref}`
                : "";
        }

        modal.showModal();
        return;
    }

    const cancelBtn = e.target.closest("[data-cancel-booking]");
    if (cancelBtn) {
        const modal = document.getElementById("cancelBookingModal");
        if (!modal) return;
        modal.querySelector("[data-cb-id]").value = cancelBtn.dataset.id || "";
        modal.querySelector("[data-cb-code]").textContent = cancelBtn.dataset.id || "";
        modal.querySelector("[data-cb-pet]").textContent = cancelBtn.dataset.pet || "";
        modal.querySelector("[data-cb-schedule]").textContent = cancelBtn.dataset.schedule || "";
        modal.showModal();
        return;
    }

    const reschedBtn = e.target.closest("[data-reschedule-booking]");
    if (reschedBtn) {
        const modal = document.getElementById("rescheduleModal");
        if (!modal) return;
        modal.querySelector("[data-rs-id]").value = reschedBtn.dataset.id || "";
        modal.querySelector("[data-rs-pet]").textContent = reschedBtn.dataset.pet || "";
        modal.querySelector("[data-rs-current]").textContent = reschedBtn.dataset.current || "";
        modal.showModal();
    }
});

(() => {
    const modal = document.getElementById("rescheduleModal");
    if (!modal) return;
    const monthEl = modal.querySelector("[data-rs-month]");
    const daysEl = modal.querySelector("[data-rs-days]");
    const hiddenDate = modal.querySelector("[data-rs-date]");
    if (!monthEl || !daysEl || !hiddenDate) return;

    let viewYear = 2026;
    let viewMonth = 11;
    let selectedIso = "2026-12-15";
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    function renderCal() {
        monthEl.textContent = `${months[viewMonth]} ${viewYear}`;
        daysEl.innerHTML = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            .map((d) => `<span class="ff-cal__dow">${d}</span>`).join("");
        const first = new Date(viewYear, viewMonth, 1).getDay();
        const total = new Date(viewYear, viewMonth + 1, 0).getDate();
        for (let i = 0; i < first; i++) daysEl.appendChild(document.createElement("span"));
        for (let day = 1; day <= total; day++) {
            const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `ff-cal__day${iso === selectedIso ? " is-selected" : ""}`;
            btn.textContent = String(day);
            btn.onclick = () => { selectedIso = iso; hiddenDate.value = iso; renderCal(); };
            daysEl.appendChild(btn);
        }
    }

    modal.querySelector("[data-rs-prev]")?.addEventListener("click", () => {
        viewMonth--;
        if (viewMonth < 0) { viewMonth = 11; viewYear--; }
        renderCal();
    });
    modal.querySelector("[data-rs-next]")?.addEventListener("click", () => {
        viewMonth++;
        if (viewMonth > 11) { viewMonth = 0; viewYear++; }
        renderCal();
    });
    renderCal();
})();

document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-booking-details]");
    if (!btn) return;

    const modal = document.getElementById("bookingDetailsModal");
    if (!modal) return;

    const d = btn.dataset;
    const set = (sel, val) => {
        const el = modal.querySelector(sel);
        if (el) el.textContent = val || "";
    };

    const status = d.status || "Pending Verification";
    const statusEl = modal.querySelector("[data-bd-status]");
    if (statusEl) {
        statusEl.textContent = status;
        statusEl.className = "ff-modal__status";
        if (status.toLowerCase().includes("confirm")) statusEl.classList.add("is-confirmed");
        if (status.toLowerCase().includes("complet")) statusEl.classList.add("is-completed");
    }

    set("[data-bd-pet]", d.pet);
    set("[data-bd-meta]", d.meta);

    // I-parse ang data-breakdown ("Label:Price|sep:Total Amount:₱775|...")
    const box = modal.querySelector(".ff-modal__box");
    if (box && d.breakdown) {
        box.innerHTML = "";
        d.breakdown.split("|").forEach((part) => {
            if (!part) return;
            let raw = part;
            if (raw.startsWith("sep:")) {
                const sep = document.createElement("div");
                sep.className = "ff-modal__divider";
                box.appendChild(sep);
                raw = raw.slice(4);
            }
            const idx = raw.lastIndexOf(":");
            const label = idx >= 0 ? raw.slice(0, idx) : raw;
            const value = idx >= 0 ? raw.slice(idx + 1) : "";

            const row = document.createElement("div");
            row.className = "ff-modal__row";
            const span = document.createElement("span");
            span.textContent = label.trim();
            const strong = document.createElement("strong");
            strong.textContent = value.trim();
            row.append(span, strong);
            box.appendChild(row);
        });
    }

    // Proof of payment (itago kung walang filename)
    const proofWrap = modal.querySelector("[data-bd-proof-wrap]");
    const proofImg = modal.querySelector("[data-bd-proof-img]");
    if (proofWrap) {
        if (d.filename) {
            proofWrap.style.display = "flex";
            set("[data-bd-proof-file]", d.filename);
            set("[data-bd-proof-ref]", d.ref ? `GCash reference number: ${d.ref}` : "");
            if (proofImg) proofImg.src = `/uploads/receipts/${encodeURIComponent(d.filename)}`;
        } else {
            proofWrap.style.display = "none";
        }
    }

    if (!modal.open) modal.showModal();
});