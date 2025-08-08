// Profile page JavaScript functionality with password toggle

const profileScreen = document.getElementById('profileScreen');
const profileUsername = document.getElementById('profileUsername');
const profileEmail = document.getElementById('profileEmail');
const profilePassword = document.getElementById('profilePassword');
const profileLogoutBtn = document.getElementById('profileLogoutBtn');
const messageToast = document.getElementById('messageToast');
const passwordToggle = document.getElementById('passwordToggle');
const passwordToggleIcon = document.getElementById('passwordToggleIcon');

const analysisTabProfile = document.getElementById('analysisTabProfile');
const historyTabProfile = document.getElementById('historyTabProfile');
const profileTabProfile = document.getElementById('profileTabProfile');

let isPasswordVisible = false;
// let actualPassword = 'demo123'; // This will be loaded from storage
let actualPassword = ""; // Will be loaded from get_profile.php


document.addEventListener('DOMContentLoaded', function() {
    function ensureLoggedIn(callback) {
        chrome.storage.local.get(['isLoggedIn', 'userName', 'userEmail', 'userPassword'], function(data) {
            if (data.isLoggedIn) {
                callback(true, data);
            } else {
                callback(false, null);
            }
        });
    }

    ensureLoggedIn(function(isLoggedIn, data) {
        if (isLoggedIn) {
            loadUserProfile();
            setupProfileEventListeners();
            addInteractiveEffects();
        } else {
            window.location.href = 'popup.html';
        }
    });
});

function setupProfileEventListeners() {
    profileLogoutBtn?.addEventListener('click', handleProfileLogout);

    passwordToggle?.addEventListener('click', togglePasswordVisibility);

    passwordToggle?.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePasswordVisibility();
        }
    });

    if (passwordToggle) {
        passwordToggle.setAttribute('tabindex', '0');
        passwordToggle.setAttribute('role', 'button');
        passwordToggle.setAttribute('aria-label', 'Toggle password visibility');
    }

    analysisTabProfile?.addEventListener('click', () => navigateToTab('analysis'));
    historyTabProfile?.addEventListener('click', () => navigateToTab('history'));
    profileTabProfile?.addEventListener('click', () => navigateToTab('profile'));

    const profileFields = document.querySelectorAll('.form-field');
    profileFields.forEach(field => {
        field.addEventListener('mouseenter', () => {
            if (!field.classList.contains('password-field')) {
                field.style.transform = 'translateY(-1px)';
            }
        });

        field.addEventListener('mouseleave', () => {
            if (!field.classList.contains('password-field')) {
                field.style.transform = 'translateY(0)';
            }
        });
    });
}

function togglePasswordVisibility() {
    if (!profilePassword || !passwordToggleIcon) return;

    passwordToggle.classList.add('password-toggle-animate');
    setTimeout(() => {
        passwordToggle?.classList.remove('password-toggle-animate');
    }, 300);

    if (isPasswordVisible) {
        profilePassword.type = 'password';
        profilePassword.value = '••••••••';
        passwordToggleIcon.className = 'fas fa-eye';
        passwordToggle.setAttribute('aria-label', 'Show password');
        isPasswordVisible = false;
        showMessage('Password hidden', 'info');
    } else {
        profilePassword.type = 'text';
        profilePassword.value = actualPassword;
        passwordToggleIcon.className = 'fas fa-eye-slash';
        passwordToggle.setAttribute('aria-label', 'Hide password');
        isPasswordVisible = true;
        showMessage('Password revealed', 'info');
    }
}

function loadUserProfile() {
    $.ajax({
        url: 'http://127.0.0.1:8888/fake-review-detector-plugin/fake-review-detector-plugin/php/get_profile.php',
        method: 'GET',
        xhrFields: { withCredentials: true },
        success: function(data) {
            if (data.success) {
                if (profileUsername) profileUsername.value = data.username || '';
                if (profileEmail) profileEmail.value = data.email || '';
                if (profilePassword) {
                    actualPassword = data.password;
                    profilePassword.value = '••••••••';
                    profilePassword.type = 'password';
                }
                const profileUserName = document.getElementById('profileUserName');
                if (profileUserName) profileUserName.textContent = data.username || '';
                isPasswordVisible = false;
                if (passwordToggleIcon) passwordToggleIcon.className = 'fas fa-eye';
            } else {
                showMessage('Please log in to view profile', 'error');
                setTimeout(() => { window.location.href = 'popup.html'; }, 1500);
            }
        },
        error: function() {
            showMessage('Server error', 'error');
        }
    });
}

function handleProfileLogout() {
    if (profileLogoutBtn) {
        profileLogoutBtn.disabled = true;
        profileLogoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
    }

    $.ajax({
        url: 'http://127.0.0.1:8888/fake-review-detector-plugin/fake-review-detector-plugin/php/logout.php',
        method: 'POST',
        xhrFields: { withCredentials: true },
        complete: function() {
            chrome.storage.local.clear(function() {
                showMessage('You have been logged out successfully', 'success');
                setTimeout(() => {
                    window.location.href = 'popup.html';
                }, 1000);
            });
        }
    });

    chrome.storage.local.clear();
}

function addInteractiveEffects() {
    profileLogoutBtn?.addEventListener('click', function(e) {
        if (this.disabled) return;

        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');

        this.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    });

    passwordToggle?.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-50%) scale(1.1)';
    });

    passwordToggle?.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(-50%) scale(1)';
    });
}
