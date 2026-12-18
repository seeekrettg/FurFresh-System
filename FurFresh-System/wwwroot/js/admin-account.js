(() => {
    const byId = id => document.getElementById(id);
    const dialog = byId('accountDialog');
    const confirmation = byId('accountConfirm');
    const form = byId('accountForm');
    const fields = [...form.querySelectorAll('input[required]')];
    const toggles = form.querySelectorAll('[aria-controls]');
    const password = byId('adminPassword');
    const repeat = byId('adminRepeat');
    const error = byId('accountError');
    const confirmButton = byId('confirmSubmit');
    async function submitForm(target) {
        const response = await fetch(target.action, { method: 'POST', body: new FormData(target) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Please try again.');
        return result;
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
            const result = await submitForm(form);
            if (!result.success) failure = 'Could not confirm account creation.';
        } catch (err) {
            failure = err instanceof SyntaxError ? 'Refresh the page and try again.' : err.message;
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
        showToast('Admin account created.');
    };
})();
