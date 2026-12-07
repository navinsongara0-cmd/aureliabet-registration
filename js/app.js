document.addEventListener('DOMContentLoaded', () => {
  // 1. Tab Switching (Sign Up vs Log In)
  const tabButtons = document.querySelectorAll('.tab-btn');
  const signupForm = document.getElementById('signupForm');
  const loginForm = document.getElementById('loginForm');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const target = btn.dataset.tab;
      signupForm.classList.toggle('active', target === 'signup');
      loginForm.classList.toggle('active', target === 'login');
    });
  });

  // 2. One-Click Promo Code Application
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const promoInput = document.getElementById('promoInput');
  const promoCodeDisplay = document.getElementById('promoCodeDisplay');

  applyPromoBtn.addEventListener('click', () => {
    promoInput.value = promoCodeDisplay.textContent.trim();
    applyPromoBtn.textContent = 'Applied ✓';
    promoInput.focus();
  });

  // 3. Show / Hide Password Toggle
  document.querySelectorAll('.toggle-pass').forEach((toggleBtn) => {
    toggleBtn.addEventListener('click', () => {
      const targetInput = document.getElementById(toggleBtn.dataset.target);
      const isHidden = targetInput.type === 'password';
      targetInput.type = isHidden ? 'text' : 'password';
      toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
    });
  });

  // 4. Real-Time Password Strength Meter
  const passwordInput = document.getElementById('password');
  const strengthText = document.getElementById('strengthText');
  const bars = [
    document.getElementById('bar1'),
    document.getElementById('bar2'),
    document.getElementById('bar3'),
    document.getElementById('bar4'),
  ];

  function evaluatePasswordScore(pwd) {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  }

  passwordInput.addEventListener('input', () => {
    const val = passwordInput.value;
    const score = evaluatePasswordScore(val);
    const colors = ['#f43f5e', '#f59e0b', '#38bdf8', '#10b981'];
    const labels = ['Weak', 'Fair', 'Good', 'VIP Strong'];

    bars.forEach((bar, index) => {
      bar.style.background =
        val.length > 0 && index < score ? colors[score - 1] : 'rgba(255, 255, 255, 0.12)';
    });

    strengthText.textContent = val.length === 0 ? 'Enter password' : labels[Math.max(0, score - 1)];
    strengthText.style.color = val.length === 0 ? '#94a3b8' : colors[Math.max(0, score - 1)];
  });

  // 5. Jurisdiction-Aware Age Verification
  const currencySelect = document.getElementById('currency');
  const dobInput = document.getElementById('dob');
  const ageStatus = document.getElementById('ageStatus');
  const minAgeLabel = document.getElementById('minAgeLabel');
  const termsAgeText = document.getElementById('termsAgeText');
  const navAgeBadge = document.getElementById('navAgeBadge');
  const footerAgeBadge = document.getElementById('footerAgeBadge');

  function getRequiredAge() {
    return currencySelect.value === 'USD' ? 21 : 18;
  }

  function calculateExactAge(dobString) {
    if (!dobString) return null;
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  function updateAgeRequirements() {
    const reqAge = getRequiredAge();
    minAgeLabel.textContent = `${reqAge}+`;
    termsAgeText.textContent = `${reqAge} years old`;
    navAgeBadge.textContent = `${reqAge}+ Only`;
    footerAgeBadge.textContent = `${reqAge}+`;

    const currentAge = calculateExactAge(dobInput.value);
    if (currentAge === null || Number.isNaN(currentAge)) {
      ageStatus.textContent = `Minimum legal age: ${reqAge}`;
      ageStatus.classList.remove('valid');
      return false;
    }

    if (currentAge >= reqAge) {
      ageStatus.textContent = `Verified (${currentAge} yrs old ✓)`;
      ageStatus.classList.add('valid');
      return true;
    } else {
      ageStatus.textContent = `Detected age: ${currentAge} (Must be ${reqAge}+)`;
      ageStatus.classList.remove('valid');
      return false;
    }
  }

  currencySelect.addEventListener('change', updateAgeRequirements);
  dobInput.addEventListener('change', updateAgeRequirements);

  // 6. Sign Up Validation, Backend Save & Modal Trigger
  const welcomeModal = document.getElementById('welcomeModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;
    const termsChecked = document.getElementById('termsCheck').checked;
    const reqAge = getRequiredAge();
    const isOldEnough = updateAgeRequirements();

    // Reset errors
    document.querySelectorAll('.error-msg').forEach((el) => (el.textContent = ''));

    let isValid = true;

    if (username.length < 3) {
      document.getElementById('usernameError').textContent = 'Username must be at least 3 characters.';
      isValid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById('emailError').textContent = 'Please enter a valid email address.';
      isValid = false;
    }

    if (evaluatePasswordScore(password) < 3) {
      document.getElementById('passwordError').textContent =
        'Use 8+ chars with upper/lowercase letters and a number.';
      isValid = false;
    }

    if (!isOldEnough) {
      document.getElementById('dobError').textContent = `You must be at least ${reqAge} years old to register.`;
      isValid = false;
    }

    if (!termsChecked) {
      document.getElementById('termsError').textContent = 'You must accept the Terms & Responsible Gaming Policy.';
      isValid = false;
    }

    if (!isValid) return;

    const payload = {
      username,
      currency: currencySelect.value,
      email,
      dob: dobInput.value,
      promoCode: promoInput.value.trim().toUpperCase()
    };

    fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then((response) => response.json())
      .then((result) => {
        if (!result.ok) {
          alert(result.message || 'Could not save registration.');
          return;
        }

        // Populate and open confirmation modal
        document.getElementById('modalUsername').textContent = username;
        document.getElementById('modalCurrency').textContent = currencySelect.value;
        const codeUsed = promoInput.value.trim().toUpperCase();
        document.getElementById('modalBonusBox').innerHTML = codeUsed
          ? `Promo Code <strong>${codeUsed}</strong> Activated: <strong>100% Match + 50 Free Spins</strong>`
          : `Standard Welcome Bonus Activated: <strong>100% First Deposit Match</strong>`;

        welcomeModal.classList.add('open');
        welcomeModal.setAttribute('aria-hidden', 'false');
      })
      .catch(() => {
        alert('Server se connect nahi ho pa raha. Kya Node server chal raha hai?');
      });
  });

  closeModalBtn.addEventListener('click', () => {
    welcomeModal.classList.remove('open');
    welcomeModal.setAttribute('aria-hidden', 'true');
    signupForm.reset();
    passwordInput.dispatchEvent(new Event('input'));
    updateAgeRequirements();
  });

  // 7. Login Form Prototype Handler
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('loginIdentity').value.trim();
    const feedback = document.getElementById('loginFeedback');
    if (!id) {
      feedback.style.color = '#f43f5e';
      feedback.textContent = 'Please enter your email or username.';
      return;
    }
    feedback.style.color = '#10b981';
    feedback.textContent = `Demo Mode: Authenticated session ready for "${id}".`;
  });
});
