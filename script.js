document.addEventListener('DOMContentLoaded', () => {
    // Seamless Hero Transition & Text Deployment Logic
    const introLogo = document.getElementById('intro-logo');
    const finalLogo = document.getElementById('final-hero-logo');
    const loaderBg = document.querySelector('.loader-bg');
    const loaderBar = document.querySelector('.loader-bar-container');
    const loaderOverlay = document.getElementById('loader-overlay');

    // Target Hero Text Elements
    const heroTextContainer = document.querySelector('.hero-text');
    const heroElements = [
        document.querySelector('.logo-container'), // Navbar Logo Text
        heroTextContainer.querySelector('.hero-title'),
        heroTextContainer.querySelector('.hero-slogan'),
        heroTextContainer.querySelector('.hero-subtitle'),
        heroTextContainer.querySelector('.hero-btns')
    ];

    // Ensure Container is visible (logic handles children)
    if (heroTextContainer) {
        heroTextContainer.style.opacity = '1';
        heroTextContainer.style.transform = 'none';
    }

    // Pre-calculate and setup elements
    // We want them to emerge from the FINAL LOGO position
    if (finalLogo && heroElements.length > 0) {
        const finalLogoRect = finalLogo.getBoundingClientRect();
        const finalLogoCenterX = finalLogoRect.left + finalLogoRect.width / 2;
        const finalLogoCenterY = finalLogoRect.top + finalLogoRect.height / 2;

        heroElements.forEach(el => {
            if (!el) return;
            // Get element's natural final position
            const rect = el.getBoundingClientRect();
            const elCenterX = rect.left + rect.width / 2;
            const elCenterY = rect.top + rect.height / 2;

            // Vector from Element -> Logo (This is the shift needed to put Element BEHIND Logo)
            const shiftX = finalLogoCenterX - elCenterX;
            const shiftY = finalLogoCenterY - elCenterY;

            // Apply Key styles
            el.style.transition = 'none';
            el.style.transform = `translate(${shiftX}px, ${shiftY}px) scale(0.2)`; // Smaller start for 'deep' feel
            el.style.opacity = '0';
        });
    }

    setTimeout(() => {
        if (introLogo && finalLogo) {
            // --- Phase 1: Logo Move ---
            const startRect = introLogo.getBoundingClientRect();
            const endRect = finalLogo.getBoundingClientRect();
            const logoMoveX = endRect.left - startRect.left;
            const logoMoveY = endRect.top - startRect.top;

            // Fade Loader BG
            loaderBg.style.opacity = '0';
            loaderBar.style.opacity = '0';

            // Animate Logo
            introLogo.style.transform = `translate(${logoMoveX}px, ${logoMoveY}px)`;


            // --- Phase 2: Text Deploy (Once Logo Arrives) ---
            setTimeout(() => {
                // Swap Logos immediately as we are "there"
                finalLogo.style.opacity = '1';
                introLogo.style.opacity = '0';
                setTimeout(() => {
                    loaderOverlay.style.display = 'none';
                }, 100);

                // Reveal Text Elements Staggered
                let maxDelay = 0;
                heroElements.forEach((el, index) => {
                    if (!el) return;

                    // Ultra-slow, majestic movement
                    el.style.transition = 'all 2.5s cubic-bezier(0.25, 1, 0.5, 1)';

                    const delay = index * 200;
                    if (delay > maxDelay) maxDelay = delay;

                    setTimeout(() => {
                        el.style.transform = 'translate(0, 0) scale(1)';
                        el.style.opacity = '1';
                    }, delay);
                });

            }, 600); // Wait for flight (even earlier overlap)

            // --- Eagle Flight (fires after loader + logo settle) ---
            setTimeout(() => {
                const eagle = document.getElementById('flying-eagle');
                const headerLogo = document.querySelector('.logo-container');
                if (!eagle || !headerLogo) return;

                // Kill ALL inherited CSS to avoid conflicts
                eagle.removeAttribute('class');
                eagle.style.cssText = '';

                const headerRect = headerLogo.getBoundingClientRect();
                const endX = headerRect.left + headerRect.width / 2;
                const endY = headerRect.top + headerRect.height / 2;

                // Start center-screen, clear below the header
                const startX = window.innerWidth / 2;
                const startY = window.innerHeight * 0.55;

                // Set initial state via inline style
                eagle.style.cssText = `
                    display: block;
                    position: fixed;
                    width: 192px; /* Increased by 20% from 160px */
                    height: auto;
                    z-index: 10000;
                    pointer-events: none;
                    left: ${startX}px;
                    top: ${startY}px;
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                    filter: drop-shadow(0 0 12px rgba(14,165,233,0.8));
                    transition: none;
                `;

                const DURATION = 2000;
                let t0 = null;

                function fly(ts) {
                    if (!t0) t0 = ts;
                    const p = Math.min((ts - t0) / DURATION, 1);
                    const ease = 1 - Math.pow(1 - p, 3); // easeOutCubic

                    // Recalculate target constantly since the logo is still CSS-transitioning
                    // into its final place at the top navbar.
                    const currentTargetRect = headerLogo.getBoundingClientRect();
                    // Offset to land exactly on the 'M' in MS GROUP (left-ish and slightly up)
                    const endX = currentTargetRect.left + 20;
                    const endY = currentTargetRect.top - 10;

                    const x = startX + (endX - startX) * ease;
                    const y = startY + (endY - startY) * ease;
                    const sc = 1 - p * 0.7;     // 1 → 0.3
                    const fl = 1 + 0.15 * Math.sin(p * Math.PI * 16); // wing flap

                    // No fade out! Stays at opacity 1
                    const op = 1;

                    eagle.style.left = x + 'px';
                    eagle.style.top = y + 'px';
                    eagle.style.transform = `translate(-50%,-50%) scale(${sc}) scaleX(${fl})`;
                    eagle.style.opacity = op;

                    if (p < 1) requestAnimationFrame(fly);
                    // Else: do nothing, leave it right there permanently!
                }

                requestAnimationFrame(fly);
            }, 1400);
        }
    }, 2000);

    // Initialize AOS (Animate On Scroll)
    AOS.init({
        once: true,
        offset: 100,
        duration: 800,
        easing: 'ease-out-cubic',
    });



    // Mobile Menu Toggle
    const menuToggle = document.getElementById('mobile-menu');
    const navMenu = document.querySelector('.nav-menu');

    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.classList.toggle('spinning');
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });

    // Navbar Scroll Effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Dynamic Background Switching
        const sections = document.querySelectorAll('section');
        const fixedBg = document.getElementById('dynamic-bg');

        /* 
           Simple concept: 
           Hero -> Hero Image
           Services -> darker abstract
           Contact -> solid dark
           
           We can simulate this by changing gradients or images if we had multiple.
           For now, we will toggle classes/filters to change the vibe.
        */

        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        // Apply effects based on section
        if (current === 'services' || current === 'products') {
            fixedBg.style.filter = 'brightness(0.3) blur(2px) hue-rotate(45deg)'; // Shift color for variety
        } else if (current === 'clients') {
            fixedBg.style.filter = 'brightness(0.2) hue-rotate(90deg)';
        } else {
            // Default Hero state
            fixedBg.style.filter = 'brightness(0.6) blur(0px) hue-rotate(0deg)';
        }
    });
    // --- Language Translation Logic ---
    const translations = {
        ar: {
            nav_home: "الرئيسية",
            nav_products: "منتجاتنا",
            nav_about: "عن المصنع",
            nav_features: "مميزاتنا",
            nav_contact: "تواصل معنا",
            hero_title: `شركاء النجاح <br> <span class="gradient-text">لعلامتك التجارية</span>`,
            hero_slogan: "اطبع شنطتك .. تزيد شهرتك",
            hero_desc: "نقدم أفخم حلول التغليف والطباعة بأحدث التكنولوجيا لتعزيز علامتك التجارية، مع جودة عالمية وتصاميم مبتكرة.",
            hero_cta: "تصفح منتجاتنا",
            products_title: "منتجاتنا المميزة",
            prod_1_title: "ديزاين",
            prod_1_desc: "تصميمات إبداعية وحلول طباعة مبتكرة لعلامتك التجارية.",
            prod_2_title: "شنط قماش مطبوعة",
            prod_2_desc: "شنط قماش فاخرة (Non-woven) مطبوعة بهوية علامتك التجارية.",
            prod_3_title: "لامينيشن",
            prod_3_desc: "خامات لامينيشن بأعلى جودة لحماية وتغليف منتجاتك.",
            prod_4_title: "نايلون كلوة",
            prod_4_desc: "شنط نايلون كلوة عالية الجودة ومتينة للاستخدام اليومي.",
            prod_5_title: "نايلون يد خارجي",
            prod_5_desc: "شنط نايلون بيد خارجية قوية ومريحة للحمل.",
            prod_6_title: "هاي حمالة",
            prod_6_desc: "شنط هاي بحمالة قوية، مثالية للأوزان الكبيرة.",
            prod_7_title: "هاي كلوة",
            prod_7_desc: "شنط هاي كلوة فائقة التحمل للاستخدامات الثقيلة.",
            about_title: "من نحن؟",
            about_p1_start: "نحن",
            about_p1_end: "، الصرح الصناعي الرائد في عالم التغليف. نمتلك أحدث خطوط الإنتاج العالمية لضمان جودة لا تقبل المنافسة.",
            about_point_1: "خبرة تمتد لسنوات",
            about_point_2: "تكنولوجيا ألمانية",
            about_point_3: "توزيع لكافة المحافظات",
            about_point_4: "خامات صديقة للبيئة",
            about_point_5: "احبار عالية الجودة",
            about_point_6: "متوفر تقنية Antifreeze",
            about_point_7: "صالحة للمواد الغذائية",
            features_title: "لماذا MS GROUP؟",
            feat_shipping: "شحن مجاني (+500kg)",
            feat_design: "تصميم هوية مجاني",
            feat_time: "التزام تام بالمواعيد",
            feat_quality: "جودة خامات ممتازة",
            clients_title: "بعض عملائنا",
            footer_sales: "المبيعات",
            footer_support: "الشكاوي",
            footer_address: "باسوس، الطريق الدائري",
            prod_8_title: "رولات",
            prod_8_desc: "رولات صناعية وتغليف مرن بأعلى معايير الجودة.",
            contact_section_title: `<span class="order-gradient">اطلب دلوقتي من هنا</span> <span class="discount-badge">واستفاد بخصم 15% 🚀</span>`,
            contact_section_desc: "نحن هنا بانتظار طلبك أو استفسارك. أرسل لنا وسنقوم بالرد عليك في أقرب وقت.",
            contact_name_label: "اسم نشاطك التجاري"
        },
        en: {
            nav_home: "Home",
            nav_products: "Products",
            nav_about: "About Us",
            nav_features: "Features",
            nav_contact: "Contact Us",
            hero_title: `SUCCESS PARTNERS <br> <span class="gradient-text">FOR YOUR BRAND</span>`,
            hero_slogan: "Print your bag.. Boost your fame",
            hero_desc: "We provide premium packaging and printing solutions with the latest technology to enhance your brand, with world-class quality and innovative designs.",
            hero_cta: "Browse Products",
            products_title: "Our Premium Products",
            prod_1_title: "Design",
            prod_1_desc: "Creative designs and innovative printing solutions for your brand.",
            prod_2_title: "Printed Fabric Bags",
            prod_2_desc: "Luxury (Non-woven) fabric bags printed with your brand identity.",
            prod_3_title: "Lamination",
            prod_3_desc: "Highest quality lamination materials to protect and package your products.",
            prod_4_title: "Nylon Kidney",
            prod_4_desc: "High-quality and durable nylon kidney bags for daily use.",
            prod_5_title: "Nylon External Handle",
            prod_5_desc: "Nylon bags with strong and comfortable external handles.",
            prod_6_title: "High Carrier",
            prod_6_desc: "Strong high-carrier bags, ideal for heavy weights.",
            prod_7_title: "High Kidney",
            prod_7_desc: "Ultra-durable high kidney bags for heavy-duty use.",
            about_title: "Who Are We?",
            about_p1_start: "We are",
            about_p1_end: ", the leading industrial monument in the world of packaging. We own the latest international production lines to ensure unbeatable quality.",
            about_point_1: "Years of Experience",
            about_point_2: "German Technology",
            about_point_3: "Nationwide Distribution",
            about_point_4: "Eco-Friendly Materials",
            about_point_5: "High-Quality Inks",
            about_point_6: "Antifreeze Technology Available",
            about_point_7: "Food-Safe Materials",
            features_title: "Why MS GROUP?",
            feat_shipping: "Free Shipping (+500kg)",
            feat_design: "Free Identity Design",
            feat_time: "Punctuality Commitment",
            feat_quality: "Premium Quality Materials",
            clients_title: "Some of Our Clients",
            footer_sales: "Sales",
            footer_support: "Complaints",
            footer_address: "Basos, Ring Road",
            prod_8_title: "Rolls",
            prod_8_desc: "Industrial rolls and flexible packaging with the highest quality standards.",
            contact_section_title: `<span class="order-gradient">Order Now Here</span> <span class="discount-badge">And Get 15% Off 🚀</span>`,
            contact_section_desc: "We are waiting for your order or inquiry. Send us a message and we will respond ASAP.",
            contact_name_label: "Business Name"
        }
    };

    const langToggleBtn = document.getElementById('lang-toggle');
    const langTextSpan = document.getElementById('lang-text');

    // Check saved language or default to Arabic
    let currentLang = localStorage.getItem('ms_lang') || 'ar';
    updateLanguage(currentLang);

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            currentLang = currentLang === 'ar' ? 'en' : 'ar';
            localStorage.setItem('ms_lang', currentLang);
            updateLanguage(currentLang);
        });
    }

    function updateLanguage(lang) {
        const doc = document.documentElement;

        // Update Attributes
        doc.setAttribute('lang', lang);
        doc.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

        // Update Text Content
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                element.innerHTML = translations[lang][key];
            }
        });

        // Update Button Text
        if (langTextSpan) {
            langTextSpan.textContent = lang === 'ar' ? 'English' : 'العربية';
            langTextSpan.style.fontFamily = lang === 'ar' ? "'Cairo', sans-serif" : "'Cairo', sans-serif";
        }
    }
    // --- Interactive Mouse Parallax for Hero ---
    const heroSection = document.getElementById('hero');
    const heroVisual = document.querySelector('.hero-visual');

    if (heroSection && heroVisual) {
        heroSection.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;

            // Calculate percentage from center (-1 to 1)
            const x = (clientX / innerWidth - 0.5) * 2;
            const y = (clientY / innerHeight - 0.5) * 2;

            // Apply different intensities
            const moveX = x * 20; // 20px max movement
            const moveY = y * 20;

            // Apply to the visual wrapper (adds to existing 3D float)
            heroVisual.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translate(${moveX}px, ${moveY}px)`;
        });

        // Reset on leave
        heroSection.addEventListener('mouseleave', () => {
            heroVisual.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) translate(0, 0)';
            heroVisual.style.transition = 'transform 0.5s ease-out';
        });

        heroSection.addEventListener('mouseenter', () => {
            heroVisual.style.transition = 'transform 0.1s ease-out';
        });
    }

    // --- Product Modal Logic ---
    const modal = document.getElementById('product-modal');
    const modalCloseBtn = document.querySelector('.modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');

    // Elements to populate
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');

    // Gallery Elements
    const prevBtn = document.querySelector('.modal-nav.prev');
    const nextBtn = document.querySelector('.modal-nav.next');
    const dotsContainer = document.querySelector('.modal-dots');

    // Product Gallery Data
    const productGalleries = {
        'design': [
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.15 PM..........jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.15 PM.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.15 PM3..........5.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.16 PM.2220.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.16 PM.22223.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM.3.22.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM.36..jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM0222222222223.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM22222222222.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM3332..jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM5555555552.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.17 PM66204.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.18 255555555.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.18 PM555555.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.19 PM50.jpeg',
            'assets/new_sections/ديزاين/WhatsApp Image 2026-02-02 at 12.05.19 PM5555551.jpeg'
        ],
        'fabric': [
            'assets/new_sections/قماش/WhatsApp Image 2026-01-22 at 4.57.06 PM.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.34 AM0.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.34 AM000.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.34 AM00055.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.34 AM012.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.35 AM222222222222.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.35 AM222222222222222222222.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.35 AM5555555.jpeg',
            'assets/new_sections/قماش/WhatsApp Image 2026-02-02 at 11.55.35 AM55555555.jpeg'
        ],
        'lamination': [
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.32 01.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.32 PM.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.32 PM014.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.32 PM014000.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.32 PM25.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.33 PM........2.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.33 PM0000014.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.33 PM00001.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.33 PM0001.jpeg',
            'assets/new_sections/لامينيشن/WhatsApp Image 2026-02-02 at 12.01.33 PM22224.jpeg'
        ],
        'nylon_kidney': [
            'assets/new_sections/نايلون كلوة/00000000.jpeg',
            'assets/new_sections/نايلون كلوة/666666666666.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.24 AM02.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM000.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM00065.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM02.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM2.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM3.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.25 AM9.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.26 AM.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.26 AM000.jpeg',
            'assets/new_sections/نايلون كلوة/WhatsApp Image 2026-02-02 at 11.22.26 AM0000.jpeg'
        ],
        'nylon_external': [
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.32 AM325.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM023.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM2.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM20.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM255.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM63.jpeg',
            'assets/new_sections/نايلون يد خارجي/WhatsApp Image 2026-02-02 at 11.39.33 AM98.jpeg'
        ],
        'high_carrier': [
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.12 AM (1).jpeg',
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.12 AM.jpeg',
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.12 AM2.jpeg',
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.12 AM3.jpeg',
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.35 3.jpeg',
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.35 AM02.jpeg',
            'assets/new_sections/هاي حمالة/WhatsApp Image 2026-02-02 at 11.48.35 AM56.jpeg'
        ],
        'high_kidney': [
            'assets/new_sections/هاي كلوة/WhatsApp Image 2026-02-02 at 11.53.23 AM.jpeg',
            'assets/new_sections/هاي كلوة/WhatsApp Image 2026-02-02 at 11.53.23 AM002.jpeg',
            'assets/new_sections/هاي كلوة/WhatsApp Image 2026-02-02 at 11.53.23 AM02.jpeg',
            'assets/new_sections/هاي كلوة/WhatsApp Image 2026-02-02 at 11.53.23 AM022.jpeg',
            'assets/new_sections/هاي كلوة/WhatsApp Image 2026-02-02 at 11.53.23 AM586.jpeg'
        ],
        'rolls': [
            'https://res.cloudinary.com/dfxh95yzm/image/upload/f_auto,q_auto/v1771514495/%D8%B1%D9%88%D9%84%D8%A7%D8%AA_dibzxq.jpg'
        ]
    };

    let currentImages = [];
    let currentImageIndex = 0;

    function showImage(index) {
        if (currentImages.length === 0) return;

        // Wrap around
        if (index < 0) index = currentImages.length - 1;
        if (index >= currentImages.length) index = 0;

        currentImageIndex = index;

        // Update Image
        modalImg.style.opacity = '0';
        setTimeout(() => {
            modalImg.src = currentImages[currentImageIndex];
            modalImg.onload = () => { modalImg.style.opacity = '1'; };
        }, 200);

        // Update Dots
        const dots = document.querySelectorAll('.modal-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentImageIndex);
        });

        // Update Counter
        const counter = document.getElementById('modal-counter');
        if (counter) {
            counter.innerText = `${currentImageIndex + 1} / ${currentImages.length}`;
        }
    }

    // Open Modal
    document.querySelectorAll('.card-3d').forEach(card => {
        card.addEventListener('click', () => {
            const img = card.querySelector('img').src;
            const title = card.querySelector('h3').innerText;
            const desc = card.querySelector('p').innerText;
            const galleryId = card.getAttribute('data-gallery');

            // Set Basic Info
            modalTitle.innerText = title;
            modalDesc.innerText = desc;

            // Check for Gallery
            if (galleryId && productGalleries[galleryId]) {
                currentImages = productGalleries[galleryId];
                currentImageIndex = 0;

                // Show Navigation
                prevBtn.classList.add('show');
                nextBtn.classList.add('show');

                // Build Dots
                dotsContainer.innerHTML = '';
                currentImages.forEach((_, i) => {
                    const dot = document.createElement('div');
                    dot.className = 'modal-dot';
                    dot.addEventListener('click', () => showImage(i));
                    dotsContainer.appendChild(dot);
                });

                // Show First Image
                showImage(0);
            } else {
                // Fallback to Single Image
                currentImages = [];
                modalImg.src = img;
                modalImg.style.opacity = '1';
                prevBtn.classList.remove('show');
                nextBtn.classList.remove('show');
                dotsContainer.innerHTML = '';
                const counter = document.getElementById('modal-counter');
                if (counter) counter.innerText = '';
            }

            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
        });
    });

    // Navigation Events
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showImage(currentImageIndex - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showImage(currentImageIndex + 1);
        });
    }

    // Close Modal Function
    window.closeModal = function () {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }

    // Event Listeners for Close
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    // Close on click outside
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
            // Arrow Keys for Gallery
            if (modal.classList.contains('active') && currentImages.length > 0) {
                if (e.key === 'ArrowLeft') showImage(currentImageIndex - 1);
                if (e.key === 'ArrowRight') showImage(currentImageIndex + 1);
            }
        });
    }

    // --- ScrollSpy: Update Active Link on Scroll ---
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').includes(current)) {
                item.classList.add('active');
            }
        });
    });

    // --- Reveal Sections on Scroll ---
    const revealSections = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.15 });

    revealSections.forEach(section => revealObserver.observe(section));

    // --- Premium Enhancements: Glimmer, Zoom, Back to Top ---

    // 1. Interactive Glimmer Effect for Cards
    document.querySelectorAll('.card-3d').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${x}%`);
            card.style.setProperty('--mouse-y', `${y}%`);
        });
    });

    // 2. Back to Top Logic
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 3. Magic Zoom inside Modal (Click to Toggle)
    const modalImageWrapper = document.querySelector('.modal-image-wrapper');
    if (modalImageWrapper && modalImg) {
        modalImg.addEventListener('click', (e) => {
            if (window.innerWidth < 769) return;
            modalImageWrapper.classList.toggle('zoomed');

            if (modalImageWrapper.classList.contains('zoomed')) {
                const rect = modalImg.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                modalImg.style.transformOrigin = `${x}% ${y}%`;
            } else {
                modalImg.style.transformOrigin = 'center';
            }
        });

        modalImg.addEventListener('mousemove', (e) => {
            if (!modalImageWrapper.classList.contains('zoomed')) return;
            const rect = modalImg.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            modalImg.style.transformOrigin = `${x}% ${y}%`;
        });

        // Reset zoom function
        const resetZoom = () => {
            if (modalImageWrapper) modalImageWrapper.classList.remove('zoomed');
            if (modalImg) {
                modalImg.style.transformOrigin = 'center';
                modalImg.style.transform = '';
            }
        };

        // Attach reset to modal closing and navigation
        if (modalCloseBtn) modalCloseBtn.addEventListener('click', resetZoom);
        if (modalOverlay) modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) resetZoom(); });
        if (prevBtn) prevBtn.addEventListener('click', resetZoom);
        if (nextBtn) nextBtn.addEventListener('click', resetZoom);
    }

});

// --- Contact Form Logic ---
window.handleFormSubmit = function (e) {
    e.preventDefault();

    const btn = document.querySelector('.btn-glow[type="submit"]');
    const btnText = document.getElementById('btn-text');
    const statusDiv = document.getElementById('form-status');
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const message = document.getElementById('message').value;

    // Loading State
    const originalText = btnText.innerText;
    btnText.innerText = 'جاري الإرسال...';
    btn.style.opacity = '0.7';
    btn.disabled = true;

    // WhatsApp Logic
    const phoneNumber = "201029022006"; // Your WhatsApp number
    const text = `السلام عليكم،
اسم النشاط التجاري: ${name}
الهاتف: ${phone}
الرسالة: ${message}`;

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;

    // Open in new tab
    window.open(whatsappUrl, '_blank');

    // Success State
    statusDiv.className = 'form-status success';
    statusDiv.innerText = '✅ تم توجيهك لبرنامج الواتساب بنجاح!';

    // Reset form
    setTimeout(() => {
        document.getElementById('contact-form').reset();
        btnText.innerText = originalText;
        btn.style.opacity = '1';
        btn.disabled = false;
        statusDiv.innerText = '';
    }, 3000);
}

// --- Contact Modal Logic ---
window.openContactModal = function () {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling behind modal
    }
};

window.closeContactModal = function () {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }
};

// Global handlers for closing the Contact Modal
document.addEventListener('DOMContentLoaded', () => {
    const contactModal = document.getElementById('contact-modal');

    // Close on clicking outside the modal content
    if (contactModal) {
        contactModal.addEventListener('click', (e) => {
            if (e.target === contactModal) {
                closeContactModal();
            }
        });
    }

    // Close on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeContactModal();
        }
    });
});
