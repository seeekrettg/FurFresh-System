(() => {
    const dialog = document.getElementById('customerRegister');
    if (!dialog.showModal) return;

    const form = dialog.querySelector('form');
    const cancel = document.getElementById('cancelCustomerRegister');
    const submit = form.querySelector('[type="submit"]');
    const error = form.querySelector('[role="alert"]');
    const { Password, ConfirmPassword } = form.elements;

    document.getElementById('openCustomerRegister').addEventListener('click', event => {
        event.preventDefault();
        dialog.showModal();
    });
    cancel.onclick = () => dialog.close();
    dialog.oncancel = event => {
        if (submit.disabled) event.preventDefault();
    };
    dialog.onclose = () => {
        form.reset();
        ConfirmPassword.setCustomValidity('');
        error.textContent = '';
        form.querySelectorAll('.af-toggle--on').forEach(button => button.click());
    };

    form.oninput = () => {
        error.textContent = '';
        ConfirmPassword.setCustomValidity(ConfirmPassword.value && Password.value !== ConfirmPassword.value
            ? 'Passwords do not match.' : '');
    };

    form.onsubmit = async event => {
        event.preventDefault();
        if (submit.disabled) return;
        submit.disabled = cancel.disabled = true;
        submit.textContent = 'Creating…';
        try {
            // The existing MVC action redirects on success and returns HTML on validation errors.
            const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
            if (response.redirected) {
                location.assign(response.url);
                return;
            }
            if (!response.ok) throw new Error();
            const page = new DOMParser().parseFromString(await response.text(), 'text/html');
            error.textContent = page.querySelector('.field-validation-error, .alert-danger')?.textContent.trim()
                || 'Please check your details and try again.';
        } catch {
            error.textContent = 'Could not confirm registration. Please check your connection.';
        } finally {
            submit.disabled = cancel.disabled = false;
            submit.textContent = 'Create Account';
        }
    };
})();
