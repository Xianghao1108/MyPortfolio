document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 1. Theme Toggle System
    // ----------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    
    // Check for saved theme preference, otherwise use system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    } else if (systemPrefersDark) {
        htmlElement.setAttribute('data-theme', 'dark');
        updateThemeIcon('dark');
    } else {
        htmlElement.setAttribute('data-theme', 'light');
        updateThemeIcon('light');
    }
    
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
    
    function updateThemeIcon(theme) {
        const icon = themeToggleBtn.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'bi bi-sun-fill';
        } else {
            icon.className = 'bi bi-moon-stars-fill';
        }
    }

    // ----------------------------------------------------
    // 2. Navbar Scroll Effect
    // ----------------------------------------------------
    const navbar = document.querySelector('.navbar-custom');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // ----------------------------------------------------
    // 3. Subtitle Typewriter Effect
    // ----------------------------------------------------
    const typeElement = document.getElementById('typed-text');
    if (typeElement) {
        const words = JSON.parse(typeElement.getAttribute('data-words'));
        const wait = typeElement.getAttribute('data-wait') || 2500;
        
        let txt = '';
        let wordIndex = 0;
        let isDeleting = false;
        
        function type() {
            const current = wordIndex % words.length;
            const fullTxt = words[current];
            
            if (isDeleting) {
                txt = fullTxt.substring(0, txt.length - 1);
            } else {
                txt = fullTxt.substring(0, txt.length + 1);
            }
            
            typeElement.innerHTML = `<span class="txt">${txt}</span><span class="cursor"></span>`;
            
            let typeSpeed = 80;
            
            if (isDeleting) {
                typeSpeed /= 2;
            }
            
            if (!isDeleting && txt === fullTxt) {
                typeSpeed = wait;
                isDeleting = true;
            } else if (isDeleting && txt === '') {
                isDeleting = false;
                wordIndex++;
                typeSpeed = 400;
            }
            
            setTimeout(() => type(), typeSpeed);
        }
        
        // Start typewriter
        setTimeout(() => type(), 800);
    }

    // ----------------------------------------------------
    // 4. Skills Progress Animation on Scroll
    // ----------------------------------------------------
    const skillCards = document.querySelectorAll('.skill-card');
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target.querySelector('.skill-progress-bar');
                if (progressBar) {
                    const targetWidth = progressBar.getAttribute('data-width');
                    progressBar.style.width = targetWidth;
                }
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    skillCards.forEach(card => {
        skillObserver.observe(card);
    });

    // ----------------------------------------------------
    // 5. ScrollSpy Link Activation
    // ----------------------------------------------------
    const sections = document.querySelectorAll('section, header');
    const navLinks = document.querySelectorAll('.nav-link-custom');
    
    const scrollSpyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, {
        rootMargin: '-30% 0px -70% 0px' // Trigger active state when section takes up the sweet spot of the viewport
    });

    sections.forEach(section => {
        scrollSpyObserver.observe(section);
    });

    // Smooth scroll for nav links (also closes mobile menu)
    const navbarToggler = document.querySelector('.navbar-toggler-custom');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                // If collapse open, close it (mobile bootstrap menu)
                if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                    let bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (!bsCollapse && typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
                        bsCollapse = new bootstrap.Collapse(navbarCollapse, { toggle: false });
                    }
                    if (bsCollapse) bsCollapse.hide();
                }

                // Smooth scroll
                const offsetTop = targetSection.offsetTop - 85;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ----------------------------------------------------
    // 6. Contact Form Web3Forms Submission & Validation
    // ----------------------------------------------------
    const form = document.getElementById('contactForm');
    const alertBanner = document.getElementById('formAlert');
    
    if (form && alertBanner) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending...`;
            
            // Hide previous alerts
            alertBanner.className = 'custom-alert';
            alertBanner.style.display = 'none';

            const formData = new FormData(form);
            
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData
            })
            .then(async (response) => {
                let json = await response.json();
                if (response.status == 200) {
                    alertBanner.className = 'custom-alert success';
                    alertBanner.innerHTML = `<i class="bi bi-check-circle-fill fs-5"></i> <span>Success! Your message has been sent.</span>`;
                    alertBanner.style.display = 'flex';
                    form.reset();
                } else {
                    console.log(response);
                    alertBanner.className = 'custom-alert error';
                    alertBanner.innerHTML = `<i class="bi bi-exclamation-triangle-fill fs-5"></i> <span>${json.message || "Something went wrong. Please try again."}</span>`;
                    alertBanner.style.display = 'flex';
                }
            })
            .catch((error) => {
                console.error(error);
                alertBanner.className = 'custom-alert error';
                alertBanner.innerHTML = `<i class="bi bi-wifi-off fs-5"></i> <span>Network error. Please check your connection.</span>`;
                alertBanner.style.display = 'flex';
            })
            .then(() => {
                // Restore button state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                
                // Auto hide alert after 8 seconds
                setTimeout(() => {
                    alertBanner.style.display = 'none';
                }, 8000);
            });
        });
    }
});
