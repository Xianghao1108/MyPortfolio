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
            
            // CONFIGURATION: Set this to your actual Gmail address!
            const developerEmail = 'seanghavtoun@gmail.com';
            
            // Get form values
            const name = document.getElementById('formName').value;
            const email = document.getElementById('formEmail').value;
            const message = document.getElementById('formMessage').value;
            
            // Construct subject and body for Gmail compose window
            const subject = encodeURIComponent(`Portfolio Contact from: ${name}`);
            const body = encodeURIComponent(
                `Hello,\n\nYou have received a new contact submission from your portfolio website:\n\n` +
                `Name: ${name}\n` +
                `Email: ${email}\n\n` +
                `Message:\n${message}\n\n` +
                `---\nSent via Portfolio Contact Form`
            );
            
            // Show custom alert banner to notify the user
            alertBanner.className = 'custom-alert success';
            alertBanner.innerHTML = `<i class="bi bi-envelope-open-fill fs-5"></i> <span>Opening Gmail compose in a new tab...</span>`;
            alertBanner.style.display = 'flex';
            
            // Build direct Gmail Compose web link
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${developerEmail}&su=${subject}&body=${body}`;
            
            // Open the prefilled email compose page
            window.open(gmailUrl, '_blank');
            
            // Reset form input fields
            form.reset();
            
            // Auto hide the success banner after 6 seconds
            setTimeout(() => {
                alertBanner.style.display = 'none';
            }, 6000);
        });
    }
});

// ----------------------------------------------------
// PWA Service Worker Registration
// ----------------------------------------------------
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then((registration) => {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            })
            .catch((err) => {
                console.error('ServiceWorker registration failed: ', err);
            });
    });
}
