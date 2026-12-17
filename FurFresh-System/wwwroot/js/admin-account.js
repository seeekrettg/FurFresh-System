(() => {
    const byId = id => document.getElementById(id);
    const dialog = byId('accountDialog');
    const confirmation = byId('accountConfirm');
    const form = byId('accountForm');
    const fields = [...form.querySelectorAll('input')];
    const toggles = form.querySelectorAll('[aria-controls]');
    const password = byId('adminPassword');
    const repeat = byId('adminRepeat');
    const error = byId('accountError');
    const confirmButton = byId('confirmSubmit');
    const previewButton = byId('previewAccount');
    const previewSuccess = byId('previewSuccess');
    let noticeTimer;

    previewButton?.addEventListener('click', () => {
        previewSuccess.hidden = true;
        dialog.showModal();
    });

    // Frontend mock only. Replace with the admin API when available.
    async function mockCreateAdmin(email) {
        await new Promise(resolve => setTimeout(resolve, 900));
        return email.toLowerCase() !== 'taken@example.com';
    }

    function validationMessage(field) {
        const value = field.value;
        if (!value.trim()) return field.labels[0].textContent + ' is required.';
        switch (field.id) {
            case 'adminEmail':
                if (field.validity.typeMismatch || !/^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@]+\.[^\s@]+$/.test(value))
                    return 'Enter a valid email address, such as name@example.com.';
                break;
            case 'adminPhone':
                if (!/^(?:09|\+639)\d{9}$/.test(value))
                    return 'Use 09XXXXXXXXX or +639XXXXXXXXX without spaces or dashes.';
                break;
            case 'adminPassword':
                if (value.length < 8 || !/[A-Z]/.test(value) || !/[a-z]/.test(value) ||
                    !/\d/.test(value) || !/[^\p{L}\p{N}\s]/u.test(value))
                    return 'Password must meet all requirements above.';
                break;
            case 'adminRepeat':
                if (value !== password.value) return 'Passwords do not match.';
                break;
        }
        return '';
    }

    function validate(field) {
        const message = validationMessage(field);
        byId(field.id + 'Error').textContent = message;
        field.setAttribute('aria-invalid', String(Boolean(message)));
        return !message;
    }

    fields.forEach(field => {
        field.addEventListener('input', () => {
            error.textContent = '';
            if (field.hasAttribute('aria-invalid')) validate(field);
            if (field === password && repeat.value) validate(repeat);
        });
    });

    function reveal(button, visible) {
        byId(button.getAttribute('aria-controls')).type = visible ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(visible));
    }

    toggles.forEach(button => button.addEventListener('click', () => {
        reveal(button, button.getAttribute('aria-pressed') === 'false');
    }));

    function clearForm() {
        form.reset();
        error.textContent = '';
        fields.forEach(field => {
            field.removeAttribute('aria-invalid');
            byId(field.id + 'Error').textContent = '';
        });
        toggles.forEach(button => reveal(button, false));
    }

    dialog.oncancel = clearForm;
    byId('accountCancel').onclick = () => {
        clearForm();
        dialog.close();
    };
    byId('confirmCancel').onclick = () => confirmation.close();
    confirmation.oncancel = event => {
        if (confirmButton.disabled) event.preventDefault();
    };

    form.onsubmit = event => {
        event.preventDefault();
        if (confirmation.open) return;
        error.textContent = '';
        const invalid = fields.filter(field => !validate(field));
        if (invalid.length) invalid[0].focus();
        else confirmation.showModal();
    };

    function setBusy(busy) {
        confirmButton.disabled = byId('confirmCancel').disabled = byId('accountSubmit').disabled = busy;
        confirmButton.textContent = busy ? 'Creating…' : 'Confirm';
        byId('accountStatus').textContent = busy ? 'Creating admin account' : '';
    }

    confirmButton.onclick = async () => {
        if (confirmButton.disabled || !confirmation.open) return;
        setBusy(true);
        let failure = '';
        try {
            if (!await mockCreateAdmin(byId('adminEmail').value))
                failure = 'This email address is already in use. Try another address.';
        } catch {
            failure = 'Could not create the account. Please try again.';
        } finally {
            setBusy(false);
            confirmation.close();
        }
        if (failure) {
            error.textContent = failure;
            error.scrollIntoView({ block: 'nearest' });
            return;
        }
        clearForm();
        dialog.close();
        const message = 'Preview successful. No admin account was saved.';
        if (previewSuccess) {
            clearTimeout(noticeTimer);
            previewSuccess.hidden = false;
            previewSuccess.textContent = message;
            noticeTimer = setTimeout(() => { previewSuccess.hidden = true; }, 3200);
        } else {
            byId('toastContainer').setAttribute('role', 'status');
            showToast(message);
        }
    };
})();
