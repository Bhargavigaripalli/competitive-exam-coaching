document.addEventListener('DOMContentLoaded', () => {

  // 1. PASSWORD EYE TOGGLE
  const toggleIcons = document.querySelectorAll('.password-toggle');
  toggleIcons.forEach(toggle => {
    toggle.addEventListener('click', function() {
      const input = this.previousElementSibling;
      if (input && (input.type === 'password' || input.type === 'text')) {
        if (input.type === 'password') {
          input.type = 'text';
          // Update icon to eye-off/eye-on (we can toggle SVG contents or innerHTML)
          this.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
          `;
        } else {
          input.type = 'password';
          this.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
          `;
        }
      }
    });
  });

  // 2. VALIDATION UTILITIES
  const validators = {
    name: (val) => {
      const regex = /^[a-zA-Z\s]+$/;
      if (!val) return 'Name is required';
      if (!regex.test(val)) return 'Name must contain only alphabets';
      if (val.length > 16) return 'Name must not exceed 16 characters';
      return null;
    },
    email: (val) => {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!val) return 'Email is required';
      if (!regex.test(val)) return 'Please enter a valid email address';
      return null;
    },
    mobile: (val) => {
      const regex = /^\d{10}$/;
      if (!val) return 'Mobile number is required';
      if (!regex.test(val)) return 'Mobile number must be exactly 10 digits';
      return null;
    },
    password: (val) => {
      if (!val) return 'Password is required';
      if (val.length < 8) return 'Password must be at least 8 characters long';
      if (!/[A-Z]/.test(val)) return 'Password must contain at least one uppercase letter';
      if (!/[a-z]/.test(val)) return 'Password must contain at least one lowercase letter';
      if (!/[0-9]/.test(val)) return 'Password must contain at least one digit';
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(val)) return 'Password must contain at least one special character';
      return null;
    },
    confirmPassword: (val, pwd) => {
      if (!val) return 'Confirm Password is required';
      if (val !== pwd) return 'Passwords do not match';
      return null;
    },
    terms: (checked) => {
      if (!checked) return 'You must agree to the Terms & Conditions';
      return null;
    }
  };

  // Helper to show/hide input feedback
  function toggleFeedback(input, errorMsg) {
    const group = input.closest('.form-group');
    if (!group) return;
    
    let feedback = group.querySelector('.form-feedback');
    if (!feedback) {
      feedback = document.createElement('div');
      feedback.className = 'form-feedback';
      group.appendChild(feedback);
    }

    if (errorMsg) {
      group.classList.remove('has-success');
      group.classList.add('has-error');
      feedback.textContent = errorMsg;
    } else {
      group.classList.remove('has-error');
      group.classList.add('has-success');
      feedback.textContent = '';
    }
  }

  // 3. REGISTRATION FORM HANDLER
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    const fields = {
      name: registerForm.querySelector('#reg-name'),
      email: registerForm.querySelector('#reg-email'),
      mobile: registerForm.querySelector('#reg-mobile'),
      password: registerForm.querySelector('#reg-password'),
      confirm: registerForm.querySelector('#reg-confirm'),
      terms: registerForm.querySelector('#reg-terms')
    };

    // Live validation on blur
    if (fields.name) fields.name.addEventListener('blur', () => toggleFeedback(fields.name, validators.name(fields.name.value.trim())));
    if (fields.email) fields.email.addEventListener('blur', () => toggleFeedback(fields.email, validators.email(fields.email.value.trim())));
    if (fields.mobile) fields.mobile.addEventListener('blur', () => toggleFeedback(fields.mobile, validators.mobile(fields.mobile.value.trim())));
    if (fields.password) fields.password.addEventListener('blur', () => toggleFeedback(fields.password, validators.password(fields.password.value)));
    if (fields.confirm) fields.confirm.addEventListener('blur', () => toggleFeedback(fields.confirm, validators.confirmPassword(fields.confirm.value, fields.password.value)));

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const errName = validators.name(fields.name.value.trim());
      const errEmail = validators.email(fields.email.value.trim());
      const errMobile = validators.mobile(fields.mobile.value.trim());
      const errPassword = validators.password(fields.password.value);
      const errConfirm = validators.confirmPassword(fields.confirm.value, fields.password.value);
      const errTerms = validators.terms(fields.terms.checked);

      toggleFeedback(fields.name, errName);
      toggleFeedback(fields.email, errEmail);
      toggleFeedback(fields.mobile, errMobile);
      toggleFeedback(fields.password, errPassword);
      toggleFeedback(fields.confirm, errConfirm);
      
      const termsGroup = fields.terms.closest('.checkbox-group') || fields.terms;
      const termsFeedback = registerForm.querySelector('.terms-feedback') || document.createElement('div');
      if (errTerms) {
        termsFeedback.className = 'form-feedback terms-feedback';
        termsFeedback.style.display = 'block';
        termsFeedback.textContent = errTerms;
        if (!registerForm.querySelector('.terms-feedback')) {
          termsGroup.parentNode.insertBefore(termsFeedback, termsGroup.nextSibling);
        }
      } else {
        termsFeedback.style.display = 'none';
      }

      if (!errName && !errEmail && !errMobile && !errPassword && !errConfirm && !errTerms) {
        if (window.showToast) window.showToast('Account created successfully! Redirecting...', 'success');
        
        // Mock save user profile details to localstorage
        localStorage.setItem('userEmail', fields.email.value.trim());
        localStorage.setItem('userName', fields.name.value.trim());
        
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
      } else {
        if (window.showToast) window.showToast('Please fix validation errors first', 'error');
      }
    });
  }

  // 4. LOGIN FORM HANDLER
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const fields = {
      email: loginForm.querySelector('#login-email'),
      password: loginForm.querySelector('#login-password'),
      role: loginForm.querySelector('#login-role'),
      remember: loginForm.querySelector('#login-remember')
    };

    if (fields.email) fields.email.addEventListener('blur', () => toggleFeedback(fields.email, validators.email(fields.email.value.trim())));
    if (fields.password) fields.password.addEventListener('blur', () => {
      // Just check existence on login password, but let's run validator for thoroughness
      const err = fields.password.value ? null : 'Password is required';
      toggleFeedback(fields.password, err);
    });

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const errEmail = validators.email(fields.email.value.trim());
      const errPassword = fields.password.value ? null : 'Password is required';

      toggleFeedback(fields.email, errEmail);
      toggleFeedback(fields.password, errPassword);

      if (!errEmail && !errPassword) {
        const role = fields.role.value;
        const emailVal = fields.email.value.trim();

        // Save session credentials
        localStorage.setItem('currentUserEmail', emailVal);
        localStorage.setItem('currentUserRole', role);

        if (window.showToast) window.showToast('Logging in as ' + role + '...', 'success');
        
        setTimeout(() => {
          if (role === 'Admin') {
            window.location.href = 'admin-dashboard.html';
          } else {
            window.location.href = 'user-dashboard.html';
          }
        }, 1500);
      } else {
        if (window.showToast) window.showToast('Please enter credentials correctly', 'error');
      }
    });
  }

  // 5. CONTACT FORM HANDLER
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const fields = {
      name: contactForm.querySelector('#contact-name'),
      email: contactForm.querySelector('#contact-email'),
      subject: contactForm.querySelector('#contact-subject'),
      message: contactForm.querySelector('#contact-message')
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const errName = validators.name(fields.name.value.trim());
      const errEmail = validators.email(fields.email.value.trim());
      const errSubject = fields.subject.value.trim() ? null : 'Subject is required';
      const errMessage = fields.message.value.trim() ? null : 'Message body is required';

      toggleFeedback(fields.name, errName);
      toggleFeedback(fields.email, errEmail);
      toggleFeedback(fields.subject, errSubject);
      toggleFeedback(fields.message, errMessage);

      if (!errName && !errEmail && !errSubject && !errMessage) {
        if (window.showToast) window.showToast('Your message has been sent successfully!', 'success');
        contactForm.reset();
        
        // Remove validation classes
        contactForm.querySelectorAll('.form-group').forEach(group => {
          group.classList.remove('has-success', 'has-error');
        });
      } else {
        if (window.showToast) window.showToast('Please correct validation errors', 'error');
      }
    });
  }

  // 6. NEWSLETTER FOOTER FORM HANDLER
   const newsletterForms = document.querySelectorAll('.footer-form');

newsletterForms.forEach(form => {
    form.addEventListener('submit', (e) => {

        e.preventDefault();

        const input = form.querySelector('input');

        if (input) {

            const email = input.value.trim();
            const err = validators.email(email);

            if (!err) {

                if (window.showToast) {
                    window.showToast('Thank you for subscribing!', 'success');
                }

                input.value = '';

                setTimeout(() => {
                    window.location.href = "404.html";
                }, 2000);

            } else {

                if (window.showToast) {
                    window.showToast(err, 'error');
                }

            }
        }
    });
});
});