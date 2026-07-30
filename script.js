/**
 * Fatota Cafe - Interactive Website Scripts
 * Developed By: Ahmed Hosny
 * Date: 2026-06-17
 */

document.addEventListener('DOMContentLoaded', () => {

    function normalizeArabic(text) {
        if (!text) return '';
        return text.toLowerCase()
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .replace(/[ً-ْ]/g, '');
    }


    // Dark Mode Theme Toggle Engine
    const themeBtn = document.getElementById('theme-toggle-btn');
    const savedTheme = localStorage.getItem('fatota_theme');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeBtn) themeBtn.textContent = '☀️';
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            themeBtn.textContent = isDark ? '☀️' : '🌙';
            localStorage.setItem('fatota_theme', isDark ? 'dark' : 'light');
        });
    }


    // ==========================================================================
    // Analytics & Visitor Tracking System (Mobile & Desktop Enabled)
    // ==========================================================================
        // Unique Visitor ID Engine
    function getOrCreateVisitorId() {
        let vid = localStorage.getItem('fatota_visitor_id');
        if (!vid) {
            vid = 'vid_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
            localStorage.setItem('fatota_visitor_id', vid);
        }
        return vid;
    }

    function recordVisitorTracking() {
        const timestamp = Date.now();
        const dateStr = new Date().toISOString().split('T')[0];
        const ua = navigator.userAgent || '';
        const page = window.location.pathname || '/';
        const visitorId = getOrCreateVisitorId();

        let deviceType = '💻 كمبيوتر / لاب توب زار الموقع';
        if (/iPhone/i.test(ua)) {
            deviceType = '📱 موبايل زار الموقع (آيفون iOS)';
        } else if (/iPad/i.test(ua)) {
            deviceType = '📱 آيباد زار الموقع (iPad)';
        } else if (/Android/i.test(ua)) {
            deviceType = '📱 موبايل زار الموقع (أندرويد)';
        } else if (/Mobile|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
            deviceType = '📱 موبايل زار الموقع';
        }

        // 1. Send to Express Server API if active
        fetch('/api/track-visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ page, timestamp, dateStr, deviceType, userAgent: ua, visitorId })
        }).catch(err => {});

        // 2. Sync to localStorage for fallback
        try {
            const rawVisits = localStorage.getItem('fatota_analytics_visits');
            const visits = rawVisits ? JSON.parse(rawVisits) : [];
            
            // Only add if not duplicate visit within 5 seconds for same visitorId
            const lastVisit = visits[visits.length - 1];
            if (!lastVisit || lastVisit.visitor_id !== visitorId || (timestamp - lastVisit.timestamp > 5000)) {
                visits.push({
                    id: timestamp,
                    visitor_id: visitorId,
                    ip: deviceType,
                    user_agent: ua,
                    page: page,
                    timestamp: timestamp,
                    date_str: dateStr
                });
                if (visits.length > 1000) visits.shift();
                localStorage.setItem('fatota_analytics_visits', JSON.stringify(visits));
            }
        } catch (e) {}
    }

recordVisitorTracking();
    window.addEventListener('pageshow', (e) => {
        if (e.persisted) recordVisitorTracking();
    });

    // ==========================================================================
    // 1. Preloader Animation
    // ==========================================================================
    const preloader = document.getElementById('preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                preloader.classList.add('fade-out');
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 600); // match CSS fade-out duration
            }, 1000); // initial delay to show brand logo
        });
    }

    // ==========================================================================
    // 2. Sticky Navbar & Scroll Events
    // ==========================================================================
    const header = document.querySelector('.main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Active Section Link Highlight on Scroll
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.desktop-nav a');

    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // offset for sticky header
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // ==========================================================================
    // 3. Mobile Hamburger Menu Toggle
    // ==========================================================================
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');
    const closeMobileBtn = document.getElementById('close-mobile-nav');
    const mobileNavLinks = document.querySelectorAll('.mobile-links a');

    function toggleMobileMenu() {
        hamburgerBtn.classList.toggle('active');
        mobileNav.classList.toggle('active');
        document.body.classList.toggle('overflow-hidden'); // stop scrolling
    }

    if (hamburgerBtn && mobileNav) {
        hamburgerBtn.addEventListener('click', toggleMobileMenu);
        if (closeMobileBtn) {
            closeMobileBtn.addEventListener('click', toggleMobileMenu);
        }
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', toggleMobileMenu);
        });
    }

    // ==========================================================================
    // 4. Menu Filtering, Concept Toggle & Search System
    // ==========================================================================
    const menuTabButtons    = document.querySelectorAll('.menu-tab-btn');
    const menuItemCards     = document.querySelectorAll('.menu-item-card');
    const menuCategoryHeaders = document.querySelectorAll('.menu-category-header');
    const menuSearchInput   = document.getElementById('menu-search');
    const menuTabsContainer = document.getElementById('menu-tabs-container');
    const sweetTabsGroup    = document.getElementById('sweet-tabs');
    const savoryTabsGroup   = document.getElementById('savory-tabs');
    const conceptBtns       = document.querySelectorAll('.concept-toggle-btn');

    let activeConcept = 'sweet'; // 'sweet' | 'savory'

    // --- Filter cards and headers within the active concept ---
    
    // ==========================================================================
    // Interactive Sub-Category Tabs Engine
    // ==========================================================================
    const subTabsData = {
        all: [
            { label: "الكل 🍽️", filter: "all" },
            { label: "عصائر فريش 🍋", filter: "fresh-juice" },
            { label: "كوكتيلات 🍹", filter: "cocktails" },
            { label: "ميلك شيك 🥤", filter: "milkshake" },
            { label: "آيس كوفي 🧋", filter: "ice-coffee" },
            { label: "وافل 🧇", filter: "waffle" },
            { label: "بان كيك 🥞", filter: "pancake" },
            { label: "كنافه 🥮", filter: "konafa" },
            { label: "قشطوطه 🍮", filter: "qashtota" },
            { label: "كريب حلو 🥞", filter: "crepe-sweet" }
        ],
        drinks: [
            { label: "الكل 🍹", filter: "drinks" },
            { label: "عصائر فريش 🍋", filter: "fresh-juice" },
            { label: "كوكتيلات 🍹", filter: "cocktails" },
            { label: "ميلك شيك 🥤", filter: "milkshake" },
            { label: "آيس كوفي / فرابيه 🧋", filter: "ice-coffee" },
            { label: "كوفي كورنر ☕", filter: "hot-coffee" },
            { label: "هوت درينك 🍵", filter: "hot-drinks" },
            { label: "سموزي 🍹", filter: "smoothie" },
            { label: "زبادي 🥛", filter: "yogurt" },
            { label: "مشروبات منعشة 🌊", filter: "refreshment" },
            { label: "عصائر فردية 🧃", filter: "single-juice" },
            { label: "سوفت درينك 🥤", filter: "soft-drink" }
        ],
        sweets: [
            { label: "الكل 🍰", filter: "sweets" },
            { label: "وافل 🧇", filter: "waffle" },
            { label: "بان كيك 🥞", filter: "pancake" },
            { label: "كنافه 🥮", filter: "konafa" },
            { label: "قشطوطه 🍮", filter: "qashtota" },
            { label: "أرز باللبن 🍚", filter: "rice-pudding" },
            { label: "كريب حلو 🥞", filter: "crepe-sweet" },
            { label: "سكليت 🍳", filter: "skillet" },
            { label: "ديزرت 🍰", filter: "dessert" },
            { label: "فروت سلاط 🥤", filter: "fruit-salad" },
            { label: "آيس كريم 🍦", filter: "ice-cream" },
            { label: "أكل شتوي 🍜", filter: "winter" }
        ],
        sandwiches: [
            { label: "الكل 🍔", filter: "sandwiches" },
            { label: "برجر 🍔", filter: "burger" },
            { label: "ساندويتش 🥙", filter: "sandwich" },
            { label: "تورتيلا 🥪", filter: "tortilla" }
        ],
        'crepes-savory': [
            { label: "الكل 🥞", filter: "crepes-savory" },
            { label: "كريب مالح 🥞", filter: "crepe-savory" },
            { label: "كساديا 🫔", filter: "quesadilla" }
        ],
        meals: [
            { label: "الكل 🥘", filter: "meals" },
            { label: "باستا 🥘", filter: "pasta" },
            { label: "ميكس 🧆", filter: "mix" },
            { label: "أطباق جانبية 🥗", filter: "sides" },
            { label: "إضافات ➕", filter: "burger-extras" }
        ]
    };

    let activeSubFilter = null;

    function renderSubTabs(mainFilter) {
        const subContainer = document.getElementById('sub-tabs-wrapper') || document.getElementById('sub-tabs-container');
        const subContent = document.getElementById('sub-tabs-content');
        if (!subContainer || !subContent) return;

        const list = subTabsData[mainFilter];
        if (list && list.length > 0) {
            activeSubFilter = list[0].filter;
            subContent.innerHTML = list.map((item, idx) => `
                <button type="button" class="sub-tab-btn ${idx === 0 ? 'active' : ''}" data-sub-filter="${item.filter}">
                    ${item.label}
                </button>
            `).join('');
            
            subContainer.style.display = 'block';

            subContent.querySelectorAll('.sub-tab-btn').forEach(subBtn => {
                subBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    subContent.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
                    subBtn.classList.add('active');
                    activeSubFilter = subBtn.getAttribute('data-sub-filter');
                    filterMenu();
                });
            });
        } else {
            activeSubFilter = null;
            subContainer.style.display = 'none';
            subContent.innerHTML = '';
        }
    }

    function filterMenu() {
        const query = menuSearchInput ? menuSearchInput.value.toLowerCase().trim() : '';
        const activeTab = document.querySelector(`#${activeConcept}-tabs .menu-tab-btn.active`);
        const filterValue = activeTab ? activeTab.getAttribute('data-filter') : 'all';

        const visibleCategories = new Set();

        menuItemCards.forEach(card => {
            const concept  = card.getAttribute('data-concept');
            const category = card.getAttribute('data-category');
            const h3 = card.querySelector('h3');
            const title = h3 ? h3.textContent.toLowerCase() : '';

            // Must match active concept
            if (concept !== activeConcept) {
                card.classList.add('hide');
                card.classList.remove('show');
                return;
            }

            const drinksCats = ['fruit-salad', 'hot-coffee', 'hot-drinks', 'cocktails', 'milkshake', 'ice-coffee', 'fresh-juice', 'single-juice', 'smoothie', 'yogurt', 'refreshment', 'soft-drink'];
            const sweetsCats = ['rice-pudding', 'qashtota', 'konafa', 'pancake', 'waffle', 'skillet', 'crepe-sweet', 'dessert', 'winter', 'ice-cream'];
            const sandwichesCats = ['burger', 'sandwich', 'tortilla'];
            const crepesSavoryCats = ['crepe-savory', 'quesadilla'];
            const mealsCats = ['pasta', 'mix', 'sides', 'burger-extras'];

            const matchesSearch = query === '' || normalizeArabic(title).includes(normalizeArabic(query));
            const effectiveFilter = activeSubFilter || filterValue;

            let matchesCategory = false;
            if (effectiveFilter === 'all') {
                matchesCategory = true;
            } else if (effectiveFilter === 'drinks') {
                matchesCategory = drinksCats.includes(category);
            } else if (effectiveFilter === 'sweets') {
                matchesCategory = sweetsCats.includes(category);
            } else if (effectiveFilter === 'sandwiches') {
                matchesCategory = sandwichesCats.includes(category);
            } else if (effectiveFilter === 'crepes-savory') {
                matchesCategory = crepesSavoryCats.includes(category);
            } else if (effectiveFilter === 'meals') {
                matchesCategory = mealsCats.includes(category);
            } else {
                matchesCategory = category === effectiveFilter;
            }

            if (matchesSearch && matchesCategory) {
                card.classList.remove('hide');
                card.classList.add('show');
                visibleCategories.add(category);
            } else {
                card.classList.remove('show');
                card.classList.add('hide');
            }
        });

        // Show / hide partition headers
        menuCategoryHeaders.forEach(header => {
            const hConcept  = header.getAttribute('data-concept');
            const hCatId    = header.getAttribute('data-cat-id');
            if (hConcept !== activeConcept) {
                header.classList.add('hide');
                return;
            }
            if (visibleCategories.has(hCatId)) {
                header.classList.remove('hide');
            } else {
                header.classList.add('hide');
            }
        });
    }

    // --- Switch concept (Sweet ↔ Savory) ---
    function switchConcept(concept) {
        activeConcept = concept;

        // Update toggle buttons
        conceptBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-concept') === concept);
        });

        // Switch tab groups visibility
        if (concept === 'sweet') {
            sweetTabsGroup.classList.remove('hidden-group');
            savoryTabsGroup.classList.add('hidden-group');
            menuTabsContainer.classList.remove('savory-tab-active');
        } else {
            sweetTabsGroup.classList.add('hidden-group');
            savoryTabsGroup.classList.remove('hidden-group');
            menuTabsContainer.classList.add('savory-tab-active');
        }

        // Reset active tab to "all" in the newly visible group
        const newGroupTabs = concept === 'sweet'
            ? sweetTabsGroup.querySelectorAll('.menu-tab-btn')
            : savoryTabsGroup.querySelectorAll('.menu-tab-btn');

        newGroupTabs.forEach((btn, i) => {
            btn.classList.toggle('active', i === 0);
        });

        // Clear search
        if (menuSearchInput) menuSearchInput.value = '';

        
        // Update category divider header
        const dividerTitle = document.getElementById('category-divider-title');
        if (dividerTitle) {
            const activeTab = document.querySelector(`#${concept}-tabs .menu-tab-btn.active`);
            const tabName = activeTab ? activeTab.textContent.trim() : '';
            if (concept === 'sweet') {
                dividerTitle.textContent = `🍰 قائمة الحلو والديزرت${tabName ? ' - ' + tabName : ''}`;
            } else {
                dividerTitle.textContent = `🍽️ قائمة الحادق والوجبات${tabName ? ' - ' + tabName : ''}`;
            }
        }
        filterMenu();
    }

    // --- Concept toggle listeners ---
    conceptBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchConcept(btn.getAttribute('data-concept'));
        });
    });

    // --- Tab click listeners ---
    menuTabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Only activate tabs in the visible group
            const btnGroup = button.closest('.tabs-group');
            if (!btnGroup) return;
            btnGroup.querySelectorAll('.menu-tab-btn').forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            filterMenu();
        });
    });

    // --- Category Header Click filtering ---
    menuCategoryHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const catId = header.getAttribute('data-cat-id');
            const correspondingTab = document.querySelector(`#${activeConcept}-tabs .menu-tab-btn[data-filter="${catId}"]`);
            if (correspondingTab) {
                correspondingTab.click();
                const menuSection = document.getElementById('menu');
                if (menuSection) {
                    menuSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    if (menuSearchInput) {
        menuSearchInput.addEventListener('input', filterMenu);
    }

    // Initial filter on load
    filterMenu();


    // ==========================================================================
    // 5. Pancakes Portions/Price Dynamic Selector
    // ==========================================================================
    const pancakeSelects = document.querySelectorAll('.pancake-select');

    pancakeSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            const targetSelect = e.target;
            const portionValue = targetSelect.value; // e.g. "15"
            
            // Extract attributes
            const pricesMap = JSON.parse(targetSelect.getAttribute('data-prices')); // e.g. {"10":35, "15":50...}
            const priceTargetId = targetSelect.getAttribute('data-price-target'); // e.g. "#price-nutella"
            const btnTargetId = targetSelect.getAttribute('data-btn-target'); // e.g. "#btn-nutella"
            const itemName = targetSelect.getAttribute('data-item-name'); // e.g. "بان كيك نوتيلا"

            // Get selected price
            const currentPrice = pricesMap[portionValue];

            if (currentPrice) {
                // Update price display on card
                const priceBadge = document.querySelector(priceTargetId);
                if (priceBadge) {
                    priceBadge.textContent = `${currentPrice} EGP`;
                }

                // Update WhatsApp order button details
                const orderBtn = document.querySelector(btnTargetId);
                if (orderBtn) {
                    orderBtn.setAttribute('data-item', `${itemName} - ${portionValue} قطعة`);
                    orderBtn.setAttribute('data-price', currentPrice);
                    updateWaLink(orderBtn); // Update the link natively
                }
            }
        });
    });

    // ==========================================================================
    // 6. WhatsApp Instant Order Link Generator
    // ==========================================================================
    const waBaseNumber = '201100251208'; // New Fatota WhatsApp
    const orderWaButtons = document.querySelectorAll('.btn-order-wa');

    function updateWaLink(button) {
        const item = button.getAttribute('data-item');
        const price = button.getAttribute('data-price');
        
        if (item && price) {
            // Build custom Arabic message for WhatsApp ordering
            const message = `مرحباً كافيه فطوطة 👋\nأريد طلب: *${item}*\nالسعر الإجمالي: *${price} EGP*\nيرجى تأكيد الاستلام وتجهيز الطلب. شكراً لكم!`;
            const encodedText = encodeURIComponent(message);
            
            // Detect mobile platform (Android / iOS) to trigger deep link directly
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            
            if (isMobile) {
                // Open WhatsApp application directly on mobile
                button.href = `whatsapp://send?phone=${waBaseNumber}&text=${encodedText}`;
            } else {
                // Fallback to wa.me web redirect for desktop
                button.href = `https://wa.me/${waBaseNumber}?text=${encodedText}`;
            }
            button.target = '_blank';
        }
    }

    // Initialize all order links on page load
    orderWaButtons.forEach(button => {
        updateWaLink(button);
    });

    // ==========================================================================
    // 7. Testimonial Slider (Touch & Swipe Support)
    // ==========================================================================
    const slider = document.getElementById('testimonial-slider');
    const dots = document.querySelectorAll('.slider-dots .dot');
    let currentSlide = 0;
    const slideInterval = 5000; // 5 seconds autoplay
    let autoplayTimer;

    function goToSlide(index) {
        if (!slider) return;
        currentSlide = index;
        
        // Translate slider container
        slider.style.transform = `translateX(${index * 100}%)`;
        
        // Update dots styling
        dots.forEach((dot, idx) => {
            if (idx === index) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function startAutoplay() {
        if (!slider) return;
        autoplayTimer = setInterval(() => {
            let nextSlide = (currentSlide + 1) % dots.length;
            goToSlide(nextSlide);
        }, slideInterval);
    }

    function stopAutoplay() {
        clearInterval(autoplayTimer);
    }

    // Init slider dots click handler
    dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            const slideIndex = parseInt(e.target.getAttribute('data-slide'));
            stopAutoplay();
            goToSlide(slideIndex);
            startAutoplay();
        });
    });

    // Initialize Autoplay
    startAutoplay();

    // Swipe support variables
    let startX = 0;
    let endX = 0;

    if (slider) {
        slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            stopAutoplay();
        }, { passive: true });

        slider.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            handleSwipe();
            startAutoplay();
        }, { passive: true });
    }

    function handleSwipe() {
        const threshold = 50; // swipe length threshold in pixels
        if (startX - endX > threshold) {
            // Swipe Left (Show next slide in RTL layout)
            let prevSlide = (currentSlide - 1 + dots.length) % dots.length;
            goToSlide(prevSlide);
        } else if (endX - startX > threshold) {
            // Swipe Right (Show previous slide in RTL layout)
            let nextSlide = (currentSlide + 1) % dots.length;
            goToSlide(nextSlide);
        }
    }



    // ==========================================================================
    // 9. Interactive Gallery Lightbox Modal
    // ==========================================================================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (galleryItems.length > 0 && lightbox) {
        galleryItems.forEach(item => {
            const zoomBtn = item.querySelector('.gallery-zoom-btn');
            const img = item.querySelector('img');
            const captionText = item.querySelector('h3').textContent;

            // Open lightbox event
            const openLightbox = () => {
                lightbox.style.display = 'block';
                lightboxImg.src = img.src;
                lightboxCaption.textContent = captionText;
                lightbox.setAttribute('aria-hidden', 'false');
                document.body.classList.add('overflow-hidden');
            };

            if (zoomBtn) zoomBtn.addEventListener('click', openLightbox);
            // Click anywhere on card (except if link handles it, but here it's fine)
            item.addEventListener('click', (e) => {
                if (e.target !== zoomBtn) openLightbox();
            });
        });

        // Close lightbox event
        const closeLightbox = () => {
            lightbox.style.display = 'none';
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('overflow-hidden');
        };

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        
        // Close on clicking overlay background
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target === lightboxClose) {
                closeLightbox();
            }
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.style.display === 'block') {
                closeLightbox();
            }
        });
    }

    // ==========================================================================
    // 10. Contact Form Submission via WhatsApp
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('form-name').value.trim();
            const message = document.getElementById('form-message').value.trim();

            if (!name || !message) {
                showFormStatus('يرجى ملء جميع الحقول المطلوبة.', 'error');
                return;
            }

            // Build message string (without customer phone number since they contact via their WhatsApp account anyway)
            const waMsg = `طلب تواصل جديد من موقع كافيه فطوطة 🌐\n\n👤 *الاسم الكريم:* ${name}\n💬 *الرسالة/الطلب:* \n${message}`;
            const encodedWaMsg = encodeURIComponent(waMsg);
            
            // Detect mobile platform (Android / iOS) to trigger deep link directly
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            const redirectUrl = isMobile 
                ? `whatsapp://send?phone=${waBaseNumber}&text=${encodedWaMsg}`
                : `https://wa.me/${waBaseNumber}?text=${encodedWaMsg}`;

            // Show success message and redirect
            showFormStatus('جاري توجيهك إلى واتساب لإرسال رسالتك...', 'success');
            
            setTimeout(() => {
                window.open(redirectUrl, '_blank');
                contactForm.reset();
                showFormStatus('تم الإرسال بنجاح! شكراً لتواصلك معنا.', 'success');
            }, 1500);
        });
    }

    function showFormStatus(text, type) {
        if (!formStatus) return;
        formStatus.textContent = text;
        formStatus.className = `form-status ${type}`;
    }

    // ==========================================================================
    // 11. Scroll Reveal Animations (Intersection Observer)
    // ==========================================================================
    const revealElements = document.querySelectorAll(
        '.reveal-fade, .reveal-slide-up, .reveal-fade-left, .reveal-fade-right'
    );

    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Unobserve after animating once
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(el => revealObserver.observe(el));
    }

    // ==========================================================================
    // 12. Menu Layout Switcher (Grid / Classic List View)
    // ==========================================================================
    const viewGridBtn = document.getElementById('view-grid-btn');
    const viewListBtn = document.getElementById('view-list-btn');
    const menuGrid = document.getElementById('menu-grid');

    if (viewGridBtn && viewListBtn && menuGrid) {
        viewGridBtn.addEventListener('click', () => {
            viewGridBtn.classList.add('active');
            viewListBtn.classList.remove('active');
            menuGrid.classList.remove('list-view');
        });

        viewListBtn.addEventListener('click', () => {
            viewListBtn.classList.add('active');
            viewGridBtn.classList.remove('active');
            menuGrid.classList.add('list-view');
        });
    }
    // ==========================================================================

    // ==========================================================================
    // 13. AI Chatbot - فطوطة بوت 🤖 & Shopping Cart 🛒
    // ==========================================================================
    const chatbotToggle  = document.getElementById('chatbot-trigger');
    const chatbotWindow  = document.getElementById('chatbot-window');
    const chatbotClose   = document.getElementById('chatbot-close');
    const chatbotMessages= document.getElementById('chatbot-body');
    const chatbotInput   = document.getElementById('chatbot-input');
    const chatbotSend    = document.getElementById('chatbot-send');

    if (chatbotToggle && chatbotWindow) {
        // ── Full menu knowledge base ───────────────────────────
        const menuDB = [
    {name:"فروت سلاط فطوطة",price:"80",cat:"فروت سلاط",concept:"sweet"},
    {name:"فخفاخينا",price:"80",cat:"فروت سلاط",concept:"sweet"},
    {name:"قنبله",price:"85",cat:"فروت سلاط",concept:"sweet"},
    {name:"مانجو قطع",price:"70",cat:"فروت سلاط",concept:"sweet"},
    {name:"قهوة تركي",price:"25",cat:"كوفي كورنر",concept:"sweet"},
    {name:"قهوة تركي دبل",price:"45",cat:"كوفي كورنر",concept:"sweet"},
    {name:"قهوة فرنساوي",price:"50",cat:"كوفي كورنر",concept:"sweet"},
    {name:"قهوة بندق",price:"50",cat:"كوفي كورنر",concept:"sweet"},
    {name:"نسكافية بلاك",price:"30",cat:"كوفي كورنر",concept:"sweet"},
    {name:"نسكافيه بحليب",price:"45",cat:"كوفي كورنر",concept:"sweet"},
    {name:"كوفي ميكس",price:"30",cat:"كوفي كورنر",concept:"sweet"},
    {name:"إسبرسو",price:"30",cat:"كوفي كورنر",concept:"sweet"},
    {name:"إسبرسو دابل",price:"45",cat:"كوفي كورنر",concept:"sweet"},
    {name:"إسبرسو فطوطة",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"ميكاتو سنجل",price:"45",cat:"كوفي كورنر",concept:"sweet"},
    {name:"ميكاتو دابل",price:"65",cat:"كوفي كورنر",concept:"sweet"},
    {name:"كومبانه سنجل",price:"45",cat:"كوفي كورنر",concept:"sweet"},
    {name:"كومبانه دابل",price:"65",cat:"كوفي كورنر",concept:"sweet"},
    {name:"لاتيه",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"كابتشينو",price:"55",cat:"كوفي كورنر",concept:"sweet"},
    {name:"موكا",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"وايت موكا",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"فلات وايت",price:"55",cat:"كوفي كورنر",concept:"sweet"},
    {name:"بينا باتر",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"كورتادو",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"لاتيه لوتس",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"لاتيه نوتيلا",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"كراميل ميكاتو",price:"60",cat:"كوفي كورنر",concept:"sweet"},
    {name:"هوت شوكليت",price:"50",cat:"هوت درينك",concept:"sweet"},
    {name:"هوت شوكليت مارشيملو",price:"65",cat:"هوت درينك",concept:"sweet"},
    {name:"هوت سيدر",price:"50",cat:"هوت درينك",concept:"sweet"},
    {name:"شاي",price:"20",cat:"هوت درينك",concept:"sweet"},
    {name:"براد شاي",price:"50",cat:"هوت درينك",concept:"sweet"},
    {name:"شاي بحليب",price:"35",cat:"هوت درينك",concept:"sweet"},
    {name:"شاي كرك",price:"30",cat:"هوت درينك",concept:"sweet"},
    {name:"شاي أخضر",price:"20",cat:"هوت درينك",concept:"sweet"},
    {name:"شاي فليفر",price:"25",cat:"هوت درينك",concept:"sweet"},
    {name:"ينسون",price:"20",cat:"هوت درينك",concept:"sweet"},
    {name:"نعناع",price:"20",cat:"هوت درينك",concept:"sweet"},
    {name:"كركدية",price:"20",cat:"هوت درينك",concept:"sweet"},
    {name:"جنزبيل",price:"35",cat:"هوت درينك",concept:"sweet"},
    {name:"قرفة بحليب",price:"60",cat:"هوت درينك",concept:"sweet"},
    {name:"سحلب مكسرات",price:"60",cat:"هوت درينك",concept:"sweet"},
    {name:"سحلب فواكه",price:"70",cat:"هوت درينك",concept:"sweet"},
    {name:"سحلب لوتس",price:"60",cat:"هوت درينك",concept:"sweet"},
    {name:"سحلب أوريو",price:"65",cat:"هوت درينك",concept:"sweet"},
    {name:"سحلب باستاشيو",price:"80",cat:"هوت درينك",concept:"sweet"},
    {name:"صيدلية (ليمون - برتقال - قرفة - جنزبيل)",price:"50",cat:"هوت درينك",concept:"sweet"},
    {name:"إسعاف (ينسون - ليمون - جنزبيل)",price:"50",cat:"هوت درينك",concept:"sweet"},
    {name:"مسكن (ليمون - عسل - قرفة)",price:"45",cat:"هوت درينك",concept:"sweet"},
    {name:"كهرباء (ليمون - برتقال - عسل)",price:"45",cat:"هوت درينك",concept:"sweet"},
    {name:"فطوطة (مانجو + موز + فراوله + كيوي + توت)",price:"75",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"فطوطة اسبشيال (مانجو - كيوي - فراوله + توت)",price:"75",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"بينا كولادا (أناناس + لبن جوز هند + كريمة + رمان)",price:"70",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"بيبي لاف (مانجو + لبن جوز هند + أناناس)",price:"60",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"فلوريدا (جوافه + فراوله + مانجو + رمان)",price:"60",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"مانجويني (مانجو + موز + آيس كريم فانيليا + قرفة)",price:"60",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"أفوكادو مكسرات",price:"80",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"أفوكادو مكسرات وعسل",price:"90",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"أفوكادو كيوي",price:"110",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"أفوكادو مانجو كيوي مكسرات",price:"120",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"مانجو باشون فروت",price:"65",cat:"كوكتيلات فطوطة",concept:"sweet"},
    {name:"أوريو",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"كراميل",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"لوتس",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"تشيز كيك",price:"60",cat:"ميلك شيك",concept:"sweet"},
    {name:"بلو بيري",price:"50",cat:"ميلك شيك",concept:"sweet"},
    {name:"ميكس بيري",price:"50",cat:"ميلك شيك",concept:"sweet"},
    {name:"مانجو",price:"50",cat:"ميلك شيك",concept:"sweet"},
    {name:"فراوله",price:"50",cat:"ميلك شيك",concept:"sweet"},
    {name:"توينكز",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"باستاشيو",price:"80",cat:"ميلك شيك",concept:"sweet"},
    {name:"كيت كات",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"سنيكرز",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"مارس",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"كاجو",price:"80",cat:"ميلك شيك",concept:"sweet"},
    {name:"شوكليت",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"نوتيلا",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"فانيليا",price:"70",cat:"ميلك شيك",concept:"sweet"},
    {name:"آيس لاتيه",price:"60",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"أسبانش لاتيه",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"آيس لاتيه تيرامسيو",price:"100",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"آيس كابتشينو",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"آيس أمريكان كوفي",price:"60",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"آيس موكا",price:"60",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"آيس وايت موكا",price:"60",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه كوفي",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه فانيليا",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه كراميل",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه شوكولاتة",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه بندق",price:"70",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه لوتس",price:"80",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"فرابيه باستاشيو",price:"80",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"آيس لاتيه بوبا",price:"90",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"إضافة بوبا",price:"30",cat:"آيس كوفي / فرابيه",concept:"sweet"},
    {name:"موز باللبن",price:"50",cat:"عصائر فريش",concept:"sweet"},
    {name:"رمان",price:"50",cat:"عصائر فريش",concept:"sweet"},
    {name:"جوافه",price:"50",cat:"عصائر فريش",concept:"sweet"},
    {name:"جوافه بحليب",price:"50",cat:"عصائر فريش",concept:"sweet"},
    {name:"بلح باللبن",price:"50",cat:"عصائر فريش",concept:"sweet"},
    {name:"بطيخ",price:"50",cat:"عصائر فريش",concept:"sweet"},
    {name:"كيوي",price:"60",cat:"عصائر فريش",concept:"sweet"},
    {name:"كيوي مانجو",price:"70",cat:"عصائر فريش",concept:"sweet"},
    {name:"مانجو أناناس",price:"70",cat:"عصائر فريش",concept:"sweet"},
    {name:"برتقال جزر",price:"60",cat:"عصائر فريش",concept:"sweet"},
    {name:"بطيخ نعناع",price:"60",cat:"عصائر فريش",concept:"sweet"},
    {name:"جوافه نعناع",price:"45",cat:"عصائر فريش",concept:"sweet"},
    {name:"فراوله جرجير",price:"60",cat:"عصائر فريش",concept:"sweet"},
    {name:"كيوي برتقال",price:"70",cat:"عصائر فريش",concept:"sweet"},
    {name:"برتقال",price:"50",cat:"عصائر فردية",concept:"sweet"},
    {name:"مانجو",price:"50",cat:"عصائر فردية",concept:"sweet"},
    {name:"فراوله",price:"50",cat:"عصائر فردية",concept:"sweet"},
    {name:"ليمون نعناع",price:"45",cat:"عصائر فردية",concept:"sweet"},
    {name:"كنتالوب",price:"50",cat:"عصائر فردية",concept:"sweet"},
    {name:"برتقال",price:"50",cat:"سموزي",concept:"sweet"},
    {name:"مانجو",price:"50",cat:"سموزي",concept:"sweet"},
    {name:"فراوله",price:"50",cat:"سموزي",concept:"sweet"},
    {name:"ليمون / ليمون نعناع",price:"45",cat:"سموزي",concept:"sweet"},
    {name:"بطيخ",price:"50",cat:"سموزي",concept:"sweet"},
    {name:"كيوي",price:"60",cat:"سموزي",concept:"sweet"},
    {name:"بلو بيري",price:"50",cat:"سموزي",concept:"sweet"},
    {name:"ميكس بيري",price:"50",cat:"سموزي",concept:"sweet"},
    {name:"باشون فروت",price:"65",cat:"سموزي",concept:"sweet"},
    {name:"مانجو باشون فروت",price:"65",cat:"سموزي",concept:"sweet"},
    {name:"زبادي مانجو",price:"60",cat:"زبادي",concept:"sweet"},
    {name:"زبادي فراوله",price:"60",cat:"زبادي",concept:"sweet"},
    {name:"زبادي بلوبيري",price:"60",cat:"زبادي",concept:"sweet"},
    {name:"زبادي ميكس بيري",price:"60",cat:"زبادي",concept:"sweet"},
    {name:"زبادي موز",price:"60",cat:"زبادي",concept:"sweet"},
    {name:"زبادي عسل",price:"60",cat:"زبادي",concept:"sweet"},
    {name:"زبادي فطوطه",price:"70",cat:"زبادي",concept:"sweet"},
    {name:"هاواي (مينت + صودا + أناناس)",price:"50",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"بلو هاواي (بلو كوراسون + صودا + أناناس)",price:"55",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"صن شاين (صودا + ليمون + نعناع + رمان)",price:"55",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"بلو بيتش (بلو كوراسون + صودا + برتقال + ليمون)",price:"60",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"شيري كولا",price:"50",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"ريد بول بلي (بلو كوراسون + برتقال + ريد بول)",price:"100",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"مخبتو",price:"60",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"آيس تي / آيس تي بوبا",price:"60",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"في يلو",price:"65",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"توتي بينك",price:"65",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"انتعاش فطوطة",price:"60",cat:"مشروبات منعشة",concept:"sweet"},
    {name:"آيس كريم ٢ بولة",price:"40",cat:"آيس كريم",concept:"sweet"},
    {name:"آيس كريم ٣ بولة",price:"50",cat:"آيس كريم",concept:"sweet"},
    {name:"آيس كريم فواكه",price:"60",cat:"آيس كريم",concept:"sweet"},
    {name:"آيس كريم فطوطة",price:"75",cat:"آيس كريم",concept:"sweet"},
    {name:"آيس كريم بولة",price:"20",cat:"آيس كريم",concept:"sweet"},
    {name:"مياه كبيرة",price:"15",cat:"سوفت درينك",concept:"sweet"},
    {name:"مياه صغيرة",price:"10",cat:"سوفت درينك",concept:"sweet"},
    {name:"بيبسي",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"ميرندا",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"سفن",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"ببريل",price:"35",cat:"سوفت درينك",concept:"sweet"},
    {name:"فيروز",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"شويبس",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"في كولا",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"تويست",price:"30",cat:"سوفت درينك",concept:"sweet"},
    {name:"ريد بول",price:"85",cat:"سوفت درينك",concept:"sweet"},
    {name:"سحلب",price:"40",cat:"أكل شتوي",concept:"sweet"},
    {name:"سحلب مكسرات",price:"60",cat:"أكل شتوي",concept:"sweet"},
    {name:"بليلة",price:"40",cat:"أكل شتوي",concept:"sweet"},
    {name:"حمص الشام",price:"45",cat:"أكل شتوي",concept:"sweet"},
    {name:"أم علي ساده",price:"50",cat:"أكل شتوي",concept:"sweet"},
    {name:"أم علي مكسرات",price:"75",cat:"أكل شتوي",concept:"sweet"},
    {name:"أم علي مكسرات وفواكه + آيس كريم",price:"90",cat:"أكل شتوي",concept:"sweet"},
    {name:"تشيز كيك",price:"60",cat:"ديزرت",concept:"sweet"},
    {name:"تشيز كيك فليفر",price:"75",cat:"ديزرت",concept:"sweet"},
    {name:"فادج كيك",price:"65",cat:"ديزرت",concept:"sweet"},
    {name:"براونيز",price:"100",cat:"ديزرت",concept:"sweet"},
    {name:"مولتن كيك",price:"100",cat:"ديزرت",concept:"sweet"},
    {name:"طاجن نوتيلا",price:"65",cat:"ديزرت",concept:"sweet"},
    {name:"طاجن نوتيلا لوتس",price:"75",cat:"ديزرت",concept:"sweet"},
    {name:"طاجن نوتيلا باستاشيو",price:"100",cat:"ديزرت",concept:"sweet"},
    {name:"طاجن نوتيلا فواكه + آيس كريم",price:"100",cat:"ديزرت",concept:"sweet"},
    {name:"طاجن وافل نوتيلا فواكه + آيس كريم",price:"100",cat:"ديزرت",concept:"sweet"},
    {name:"أرز باللبن ساده",price:"40",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن مكسرات",price:"50",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن عسل",price:"45",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن نوتيلا",price:"50",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن فراوله",price:"50",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن مانجو",price:"50",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن باستاشيو",price:"60",cat:"أرز باللبن",concept:"sweet"},
    {name:"أرز باللبن فواكه + آيس كريم",price:"75",cat:"أرز باللبن",concept:"sweet"},
    {name:"قشطوطه كلاسيك",price:"55",cat:"قشطوطه",concept:"sweet"},
    {name:"قشطوطه نوتيلا",price:"60",cat:"قشطوطه",concept:"sweet"},
    {name:"قشطوطه لوتس",price:"70",cat:"قشطوطه",concept:"sweet"},
    {name:"قشطوطه كيندر",price:"70",cat:"قشطوطه",concept:"sweet"},
    {name:"قشطوطه باستاشيو",price:"65",cat:"قشطوطه",concept:"sweet"},
    {name:"قشطوطه مانجو",price:"65",cat:"قشطوطه",concept:"sweet"},
    {name:"قشطوطه فراوله",price:"65",cat:"قشطوطه",concept:"sweet"},
    {name:"كنافه نوتيلا",price:"50",cat:"كنافه",concept:"sweet"},
    {name:"كنافه نوتيلا لوتس",price:"60",cat:"كنافه",concept:"sweet"},
    {name:"كنافه نوتيلا كيندر",price:"60",cat:"كنافه",concept:"sweet"},
    {name:"كنافه نوتيلا باستاشيو",price:"70",cat:"كنافه",concept:"sweet"},
    {name:"كنافه نوتيلا مانجو",price:"60",cat:"كنافه",concept:"sweet"},
    {name:"كنافه نوتيلا فواكه",price:"75",cat:"كنافه",concept:"sweet"},
    {name:"بان كيك نوتيلا ١٠ قطع",price:"40",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك نوتيلا ٣٠ قطعة",price:"105",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك لوتس ١٠ قطع",price:"60",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك لوتس ٢٠ قطع",price:"80",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك لوتس ٢٥ قطعة",price:"95",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك باستاشيو ١٥ قطعة",price:"75",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك باستاشيو ٢٠ قطعة",price:"95",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك باستاشيو ٢٥ قطعة",price:"115",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك فورسيزون ٢٠ قطعة",price:"80",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك فورسيزون ٢٥ قطعة",price:"95",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك فورسيزون ٣٠ قطعة",price:"135",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك فواكه ٣٠ قطعة",price:"135",cat:"بان كيك",concept:"sweet"},
    {name:"بان كيك مارشيملو",price:"135",cat:"بان كيك",concept:"sweet"},
    {name:"وافل نوتيلا قطعة",price:"40",cat:"وافل",concept:"sweet"},
    {name:"وافل نوتيلا قطعتين",price:"75",cat:"وافل",concept:"sweet"},
    {name:"وافل نوتيلا ٣ قطع",price:"155",cat:"وافل",concept:"sweet"},
    {name:"وافل نوتيلا ٤ قطع",price:"45",cat:"وافل",concept:"sweet"},
    {name:"وافل لوتس قطعة",price:"85",cat:"وافل",concept:"sweet"},
    {name:"وافل لوتس قطعتين",price:"130",cat:"وافل",concept:"sweet"},
    {name:"وافل لوتس ٣ قطع",price:"175",cat:"وافل",concept:"sweet"},
    {name:"وافل لوتس ٤ قطع",price:"55",cat:"وافل",concept:"sweet"},
    {name:"وافل باستاشيو قطعة",price:"105",cat:"وافل",concept:"sweet"},
    {name:"وافل باستاشيو قطعتين",price:"160",cat:"وافل",concept:"sweet"},
    {name:"وافل باستاشيو ٣ قطع",price:"150",cat:"وافل",concept:"sweet"},
    {name:"وافل باستاشيو ٤ قطع",price:"150",cat:"وافل",concept:"sweet"},
    {name:"وافل نوتيلا فواكه + آيس كريم",price:"30",cat:"وافل",concept:"sweet"},
    {name:"وافل نوتيلا مارشيملو",price:"40",cat:"وافل",concept:"sweet"},
    {name:"وافل استيك نوتيلا",price:"50",cat:"وافل",concept:"sweet"},
    {name:"وافل استيك لوتس",price:"115",cat:"وافل",concept:"sweet"},
    {name:"وافل استيك باستاشيو",price:"215",cat:"وافل",concept:"sweet"},
    {name:"سكليت وافل",price:"100",cat:"سكليت",concept:"sweet"},
    {name:"سكليت براونيز",price:"80",cat:"سكليت",concept:"sweet"},
    {name:"سكليت مولتين كيك",price:"120",cat:"سكليت",concept:"sweet"},
    {name:"سكليت كورواسون",price:"100",cat:"سكليت",concept:"sweet"},
    {name:"كريب دبي",price:"130",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب نوتيلا",price:"65",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب نوتيلا موز",price:"75",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب نوتيلا موز أوريو",price:"80",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب نوتيلا لوتس",price:"80",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب نوتيلا باستاشيو",price:"90",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب نوتيلا كيندر",price:"80",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب فيوتشيني (من اختيارك)",price:"80",cat:"كريب حلو",concept:"sweet"},
    {name:"كريب فطوطة (رول براونيز - هوهوز)",price:"100",cat:"كريب حلو",concept:"sweet"},
    {name:"باستا ساده",price:"70",cat:"باستا",concept:"savory"},
    {name:"باستا وايت صوص",price:"80",cat:"باستا",concept:"savory"},
    {name:"باستا ريد صوص",price:"80",cat:"باستا",concept:"savory"},
    {name:"باستا فطوطة",price:"110",cat:"باستا",concept:"savory"},
    {name:"باستا مكس جبن",price:"110",cat:"باستا",concept:"savory"},
    {name:"كساديا سجق",price:"90",cat:"كساديا",concept:"savory"},
    {name:"كساديا لحمه",price:"110",cat:"كساديا",concept:"savory"},
    {name:"كساديا فراخ",price:"130",cat:"كساديا",concept:"savory"},
    {name:"كساديا تونه",price:"150",cat:"كساديا",concept:"savory"},
    {name:"بيف سنجل",price:"100",cat:"برجر",concept:"savory"},
    {name:"تشيكن سنجل",price:"100",cat:"برجر",concept:"savory"},
    {name:"تشيكن فطوطة",price:"130",cat:"برجر",concept:"savory"},
    {name:"بيف دابل",price:"140",cat:"برجر",concept:"savory"},
    {name:"تشيكن دابل",price:"140",cat:"برجر",concept:"savory"},
    {name:"بيف تريبل",price:"180",cat:"برجر",concept:"savory"},
    {name:"تشيكن تريبل",price:"180",cat:"برجر",concept:"savory"},
    {name:"بيف فطوطة",price:"200",cat:"برجر",concept:"savory"},
    {name:"تورتيلا بطاطس",price:"50",cat:"تورتيلا",concept:"savory"},
    {name:"تورتيلا سجق",price:"60",cat:"تورتيلا",concept:"savory"},
    {name:"تورتيلا هوت دوج",price:"60",cat:"تورتيلا",concept:"savory"},
    {name:"تورتيلا استريبس",price:"80",cat:"تورتيلا",concept:"savory"},
    {name:"تورتيلا شيش",price:"80",cat:"تورتيلا",concept:"savory"},
    {name:"تورتيلا شاورما",price:"80",cat:"تورتيلا",concept:"savory"},
    {name:"تورتيلا برجر بلدي",price:"80",cat:"تورتيلا",concept:"savory"},
    {name:"كريب ساده",price:"70",cat:"كريب مالح",concept:"savory"},
    {name:"كريب كرانش",price:"70",cat:"كريب مالح",concept:"savory"},
    {name:"كريب سجق (لحوم)",price:"70",cat:"كريب مالح",concept:"savory"},
    {name:"كريب هوت دوج",price:"70",cat:"كريب مالح",concept:"savory"},
    {name:"كريب سجق (فراخ)",price:"90",cat:"كريب مالح",concept:"savory"},
    {name:"كريب شاورما",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب فاهيتا",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب باربيكيو",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب رانش",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب استريبس",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب بانيه فريش",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب مكس جبن",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"كريب برجر بلدي",price:"110",cat:"كريب مالح",concept:"savory"},
    {name:"سجق",price:"60",cat:"ساندويتش",concept:"savory"},
    {name:"هوت دوج",price:"60",cat:"ساندويتش",concept:"savory"},
    {name:"كرانش",price:"60",cat:"ساندويتش",concept:"savory"},
    {name:"شاورما",price:"80",cat:"ساندويتش",concept:"savory"},
    {name:"فاهيتا",price:"80",cat:"ساندويتش",concept:"savory"},
    {name:"باربيكيو",price:"80",cat:"ساندويتش",concept:"savory"},
    {name:"بانيه فريش",price:"90",cat:"ساندويتش",concept:"savory"},
    {name:"شيش",price:"110",cat:"ساندويتش",concept:"savory"},
    {name:"استريبس",price:"110",cat:"ساندويتش",concept:"savory"},
    {name:"مكس لحوم",price:"150",cat:"ميكس",concept:"savory"},
    {name:"مكس فراخ",price:"150",cat:"ميكس",concept:"savory"},
    {name:"مكس فطوطة",price:"185",cat:"ميكس",concept:"savory"},
    {name:"ريب بطاطس",price:"30",cat:"أطباق جانبية",concept:"savory"},
    {name:"بطاطس",price:"30",cat:"أطباق جانبية",concept:"savory"},
    {name:"إضافة صوص (كاتشب / مايونيز)",price:"10",cat:"إضافات",concept:"savory"},
    {name:"تركى",price:"20",cat:"إضافات",concept:"savory"},
    {name:"سلامي",price:"20",cat:"إضافات",concept:"savory"},
    {name:"روزبيف",price:"20",cat:"إضافات",concept:"savory"},
    {name:"٢ صوابع موتزاريلا",price:"25",cat:"إضافات",concept:"savory"},
    {name:"باكت بطاطس",price:"30",cat:"إضافات",concept:"savory"},
    {name:"كرانش (٣ قطع)",price:"60",cat:"إضافات",concept:"savory"},
    {name:"هوت دوج (٣ قطع)",price:"60",cat:"إضافات",concept:"savory"},
    {name:"استريبس (٤ قطع)",price:"80",cat:"إضافات",concept:"savory"},
    {name:"برجر بلدي (قطعة)",price:"80",cat:"إضافات",concept:"savory"}
];

// Load custom prices from localStorage if any
try {
    const savedPrices = localStorage.getItem('fatota_menu_prices');
    if (savedPrices) {
        const parsedPrices = JSON.parse(savedPrices);
        menuDB.forEach(item => {
            if (parsedPrices[item.name] !== undefined) {
                item.price = parsedPrices[item.name];
            }
        });
    }
} catch (e) {
    console.error("Failed to load custom prices:", e);
}

// Load custom menu items from localStorage
try {
    const savedCustomItems = localStorage.getItem('fatota_custom_products');
    if (savedCustomItems) {
        const parsedCustomItems = JSON.parse(savedCustomItems);
        parsedCustomItems.forEach(item => {
            if (!menuDB.some(it => it.name === item.name)) {
                menuDB.push(item);
            }
        });
    }
} catch(e) {}

function syncPricesToDOM() {
    const cards = document.querySelectorAll('.menu-item-card');
    cards.forEach(card => {
        const h3 = card.querySelector('h3');
        if (h3) {
            const itemName = h3.textContent.trim();
            const dbItem = menuDB.find(it => it.name === itemName);
            if (dbItem) {
                const priceDiv = card.querySelector('.menu-item-price');
                if (priceDiv) {
                    priceDiv.textContent = `${dbItem.price} EGP`;
                }
                const orderBtn = card.querySelector('.btn-order-wa');
                if (orderBtn) {
                    orderBtn.setAttribute('data-price', dbItem.price);
                }
            }
        }
    });
}
syncPricesToDOM();

const logoLink = document.querySelector('.logo');
if (logoLink) {
    logoLink.addEventListener('dblclick', (e) => {
        e.preventDefault();
        openPasswordModal();
    });
}

function openPasswordModal() {
    let pwModal = document.getElementById('admin-password-modal');
    if (!pwModal) {
        pwModal = document.createElement('div');
        pwModal.id = 'admin-password-modal';
        pwModal.className = 'admin-password-modal';
        pwModal.innerHTML = `
            <div class="admin-modal-overlay" id="password-modal-overlay"></div>
            <div class="admin-password-content">
                <div class="admin-password-header">
                    <h3>لوحة الإدارة 🔑</h3>
                    <button class="admin-modal-close" id="password-modal-close">&times;</button>
                </div>
                <div class="admin-password-body">
                    <p>يرجى إدخال كلمة المرور لفتح لوحة تعديل الأسعار:</p>
                    <input type="password" id="admin-password-field" placeholder="••••••••" autofocus>
                    <div class="password-error-msg" id="password-error-msg"></div>
                </div>
                <div class="admin-password-footer">
                    <button class="btn btn-secondary" id="password-modal-cancel">إلغاء</button>
                    <button class="btn btn-primary" id="password-modal-submit">دخول</button>
                </div>
            </div>
        `;
        document.body.appendChild(pwModal);

        document.getElementById('password-modal-close').addEventListener('click', closePasswordModal);
        document.getElementById('password-modal-cancel').addEventListener('click', closePasswordModal);
        document.getElementById('password-modal-overlay').addEventListener('click', closePasswordModal);
        document.getElementById('password-modal-submit').addEventListener('click', submitPassword);
        document.getElementById('admin-password-field').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                submitPassword();
            }
        });
    }

    const field = document.getElementById('admin-password-field');
    const errMsg = document.getElementById('password-error-msg');
    if (field) {
        field.value = '';
        setTimeout(() => field.focus(), 100);
    }
    if (errMsg) errMsg.textContent = '';

    pwModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closePasswordModal() {
    const pwModal = document.getElementById('admin-password-modal');
    if (pwModal) {
        pwModal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

function submitPassword() {
    const field = document.getElementById('admin-password-field');
    const errMsg = document.getElementById('password-error-msg');
    if (field && field.value === "01100251208") {
        closePasswordModal();
        openPriceEditorModal();
    } else {
        if (errMsg) {
            errMsg.textContent = "عذراً، كلمة المرور غير صحيحة. حاول مرة أخرى!";
            errMsg.style.color = "#e63946";
            errMsg.style.fontSize = "0.9rem";
            errMsg.style.marginTop = "10px";
            errMsg.style.textAlign = "center";
        }
    }
}

function openPriceEditorModal() {
    let modal = document.getElementById('admin-price-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'admin-price-modal';
        modal.className = 'admin-price-modal';
        modal.innerHTML = `
            <div class="admin-modal-overlay" id="admin-modal-overlay"></div>
            <div class="admin-modal-content">
                <div class="admin-modal-header">
                    <h3>لوحة تعديل الأسعار وإضافة منتجات ⚙️</h3>
                    <button class="admin-modal-close" id="admin-modal-close">&times;</button>
                </div>
                <div class="admin-modal-add-box" style="padding:12px 15px; border-bottom:1px solid rgba(0,0,0,0.08); background:rgba(197,155,39,0.06);">
                    <button type="button" id="toggle-add-form-btn" style="width:100%; padding:9px; background:#c59b27; color:#fff; border:none; border-radius:10px; font-weight:800; cursor:pointer; font-family:'Cairo',sans-serif; font-size:0.9rem;">
                        ➕ إضافة صنف جديد للمنيو
                    </button>
                    <div id="add-product-form-box" style="display:none; margin-top:12px;">
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-bottom:8px;">
                            <input type="text" id="add-prod-name" placeholder="اسم الصنف (مثل: وافل بستاشيو)" style="padding:8px; border-radius:8px; border:1px solid #ccc; font-size:0.85rem; font-family:'Cairo',sans-serif;">
                            <input type="number" id="add-prod-price" placeholder="السعر (EGP)" style="padding:8px; border-radius:8px; border:1px solid #ccc; font-size:0.85rem; font-family:'Cairo',sans-serif;">
                        </div>
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-bottom:8px;">
                            <input type="text" id="add-prod-cat" placeholder="القسم (مثل: وافل / برجر / ديزرت)" style="padding:8px; border-radius:8px; border:1px solid #ccc; font-size:0.85rem; font-family:'Cairo',sans-serif;">
                            <select id="add-prod-concept" style="padding:8px; border-radius:8px; border:1px solid #ccc; font-size:0.85rem; font-family:'Cairo',sans-serif;">
                                <option value="sweet">حلو 🍰</option>
                                <option value="savory">حاذق / مالح 🍔</option>
                            </select>
                        </div>
                        <button type="button" id="save-new-prod-btn" style="width:100%; padding:9px; background:#00a859; color:#fff; border:none; border-radius:10px; font-weight:800; cursor:pointer; font-family:'Cairo',sans-serif; font-size:0.85rem;">
                            حفظ وإضافة الصنف للمنيو 💾
                        </button>
                    </div>
                </div>
                <div class="admin-modal-search">
                    <input type="text" id="admin-price-search" placeholder="ابحث عن صنف أو قسم...">
                </div>
                <div class="admin-modal-body" id="admin-price-list"></div>
                <div class="admin-modal-footer">
                    <button class="btn btn-secondary" id="admin-modal-cancel">إلغاء</button>
                    <button class="btn btn-primary" id="admin-modal-save">حفظ الأسعار 💾</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('admin-modal-close').addEventListener('click', closePriceEditorModal);
        document.getElementById('admin-modal-cancel').addEventListener('click', closePriceEditorModal);
        document.getElementById('admin-modal-overlay').addEventListener('click', closePriceEditorModal);
        document.getElementById('admin-price-search').addEventListener('input', filterPriceList);
        document.getElementById('admin-modal-save').addEventListener('click', savePriceChanges);
        
        document.getElementById('toggle-add-form-btn').addEventListener('click', () => {
            const box = document.getElementById('add-product-form-box');
            box.style.display = box.style.display === 'none' ? 'block' : 'none';
        });

        document.getElementById('save-new-prod-btn').addEventListener('click', addNewProductFromModal);
    }

    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    renderPriceList();
}

function addNewProductFromModal() {
    const name = document.getElementById('add-prod-name').value.trim();
    const price = parseInt(document.getElementById('add-prod-price').value);
    const cat = document.getElementById('add-prod-cat').value.trim();
    const concept = document.getElementById('add-prod-concept').value;

    if (!name || isNaN(price) || !cat) {
        alert('يرجى ملء كافة بيانات الصنف (الاسم، السعر، والقسم)!');
        return;
    }

    const newItem = { name, price, cat, concept, isCustom: true };
    menuDB.push(newItem);

    // Save custom items
    const customItems = JSON.parse(localStorage.getItem('fatota_custom_products') || '[]');
    customItems.push(newItem);
    localStorage.setItem('fatota_custom_products', JSON.stringify(customItems));

    // Append to live DOM menu grid
    appendProductToDOM(newItem);

    // Reset inputs & hide form
    document.getElementById('add-prod-name').value = '';
    document.getElementById('add-prod-price').value = '';
    document.getElementById('add-prod-cat').value = '';
    document.getElementById('add-product-form-box').style.display = 'none';

    renderPriceList();
    alert(`تمت إضافة صنف (${name}) بنجاح للمنيو وتحديث الصفحة! 🎉`);
}

function appendProductToDOM(item) {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    const card = document.createElement('div');
    card.className = 'menu-item-card show reveal-fade-up';
    card.setAttribute('data-concept', item.concept);
    card.setAttribute('data-category', item.cat.toLowerCase());
    card.innerHTML = `
        <div class="menu-item-price">${item.price} EGP</div>
        <h3>${item.name}</h3>
        <p class="menu-item-desc">صنف فاخر طازج محضر بأجود المكونات في كافيه فطوطة.</p>
        <button class="btn btn-secondary btn-order-wa" data-item="${item.name}" data-price="${item.price}">اطلب الآن 🛒</button>
    `;
    grid.appendChild(card);
}

function closePriceEditorModal() {
    const modal = document.getElementById('admin-price-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

function renderPriceList() {
    const listContainer = document.getElementById('admin-price-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';
    
    const sortedItems = [...menuDB].sort((a, b) => a.cat.localeCompare(b.cat));
    sortedItems.forEach(item => {
        const row = document.createElement('div');
        row.className = 'admin-price-row';
        row.setAttribute('data-item-name', item.name.toLowerCase());
        row.setAttribute('data-item-cat', item.cat.toLowerCase());
        const delBtnHtml = item.isCustom ? `<button type="button" class="btn-del-item" onclick="deleteCustomItemFromModal('${item.name}')" style="background:none; border:none; color:#e63946; cursor:pointer; font-size:1.1rem; margin-right:6px;" title="حذف الصنف">&times;</button>` : '';
        row.innerHTML = `
            <div class="admin-item-info">
                <span class="admin-item-name">${delBtnHtml}${item.name}</span>
                <span class="admin-item-cat">${item.cat}</span>
            </div>
            <div class="admin-item-price-input">
                <input type="number" class="admin-input-price" data-name="${item.name}" value="${item.price}" min="0">
                <span class="admin-currency">EGP</span>
            </div>
        `;
        listContainer.appendChild(row);
    });
}

function deleteCustomItemFromModal(name) {
    if (confirm(`هل تريد حذف صنف (${name}) من المنيو؟`)) {
        const idx = menuDB.findIndex(it => it.name === name);
        if (idx !== -1) menuDB.splice(idx, 1);

        const customItems = JSON.parse(localStorage.getItem('fatota_custom_products') || '[]').filter(it => it.name !== name);
        localStorage.setItem('fatota_custom_products', JSON.stringify(customItems));

        renderPriceList();
        alert('تم حذف الصنف بنجاح!');
    }
}

function filterPriceList(e) {
    const query = e.target.value.toLowerCase().trim();
    const rows = document.querySelectorAll('.admin-price-row');
    rows.forEach(row => {
        const name = row.getAttribute('data-item-name');
        const cat = row.getAttribute('data-item-cat');
        if (name.includes(query) || cat.includes(query)) {
            row.style.display = 'flex';
        } else {
            row.style.display = 'none';
        }
    });
}

function savePriceChanges() {
    const inputs = document.querySelectorAll('.admin-input-price');
    const customPrices = {};
    
    inputs.forEach(input => {
        const name = input.getAttribute('data-name');
        const price = parseInt(input.value) || 0;
        const dbItem = menuDB.find(it => it.name === name);
        if (dbItem) {
            dbItem.price = price;
        }
        customPrices[name] = price;
    });

    try {
        localStorage.setItem('fatota_menu_prices', JSON.stringify(customPrices));
        syncPricesToDOM();
        closePriceEditorModal();
        alert("تم حفظ الأسعار الجديدة بنجاح وتحديث المتصفح! 🎉");
    } catch (e) {
        console.error("Failed to save custom prices:", e);
        alert("حدث خطأ أثناء الحفظ!");
    }
}

        // ── Shopping Cart & Checkout State ─────────────────────
        let cart = [];
        let checkoutState = 'idle'; // 'idle' | 'asking_delivery_type' | 'asking_name' | 'asking_address'
        let checkoutData = {
            deliveryType: '',
            name: '',
            address: ''
        };

        const cartDrawer = document.getElementById('cart-drawer');
        const cartOverlay = document.getElementById('cart-drawer-overlay');
        const cartTrigger = document.getElementById('cart-drawer-trigger');
        const cartClose = document.getElementById('cart-drawer-close');
        const cartItemsContainer = document.getElementById('cart-drawer-items');
        const cartSubtotalEl = document.getElementById('cart-drawer-subtotal');
        const cartCheckoutBtn = document.getElementById('cart-drawer-checkout');
        const cartCountBadge = document.getElementById('cart-drawer-count');
        const chatbotCartCount = document.getElementById('chatbot-cart-count');

        // Toggle Cart Drawer
        function toggleCart(isOpen) {
            if (!cartDrawer) return;
            if (isOpen) {
                cartDrawer.classList.add('active');
                cartDrawer.setAttribute('aria-hidden', 'false');
                if (cartOverlay) cartOverlay.classList.add('active');
            } else {
                cartDrawer.classList.remove('active');
                cartDrawer.setAttribute('aria-hidden', 'true');
                if (cartOverlay) cartOverlay.classList.remove('active');
            }
        }

        if (cartTrigger) {
            cartTrigger.addEventListener('click', () => toggleCart(true));
        }
        if (cartClose) {
            cartClose.addEventListener('click', () => toggleCart(false));
        }
        if (cartOverlay) {
            cartOverlay.addEventListener('click', () => toggleCart(false));
        }

        // Add Item to Cart
        function addToCart(itemName, itemPrice) {
            const price = parseFloat(itemPrice);
            if (!itemName || isNaN(price)) return;

            const existingItem = cart.find(it => it.name === itemName);
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({
                    name: itemName,
                    price: price,
                    qty: 1
                });
            }

            saveCart();
            updateCartUI();
            toggleCart(true); // Open the drawer
        }

        // Change Item Quantity
        function changeQty(itemName, amount) {
            const item = cart.find(it => it.name === itemName);
            if (!item) return;

            item.qty += amount;
            if (item.qty <= 0) {
                removeFromCart(itemName);
            } else {
                saveCart();
                updateCartUI();
            }
        }

        // Remove Item from Cart
        function removeFromCart(itemName) {
            cart = cart.filter(it => it.name !== itemName);
            saveCart();
            updateCartUI();
        }

        // Save Cart to LocalStorage
        function saveCart() {
            try {
                localStorage.setItem('fatota_cart', JSON.stringify(cart));
            } catch (e) {
                console.error("Error saving cart to localStorage:", e);
            }
        }

        // Update Cart UI
        function updateCartUI() {
            if (!cartItemsContainer) return;
            
            cartItemsContainer.innerHTML = '';
            
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = `
                    <div class="cart-drawer-empty" style="text-align: center; padding: 40px 20px; color: rgba(250, 246, 240, 0.5);">
                        <span style="font-size: 3rem; display: block; margin-bottom: 15px;">🛒</span>
                        <p style="font-size: 1.1rem; font-weight: 700;">سلة المشتريات فارغة حالياً</p>
                        <p style="font-size: 0.9rem; margin-top: 5px;">تصفح المنيو وأضف أصنافك المفضلة!</p>
                    </div>
                `;
                if (cartSubtotalEl) cartSubtotalEl.textContent = '0 EGP';
                if (cartCountBadge) {
                    cartCountBadge.textContent = '0';
                    cartCountBadge.classList.remove('active');
                }
                if (chatbotCartCount) {
                    chatbotCartCount.textContent = '0';
                    chatbotCartCount.classList.remove('active');
                }
                if (cartCheckoutBtn) cartCheckoutBtn.disabled = true;
                return;
            }

            let subtotal = 0;
            let totalQty = 0;

            cart.forEach(item => {
                const itemTotal = item.price * item.qty;
                subtotal += itemTotal;
                totalQty += item.qty;

                const row = document.createElement('div');
                row.className = 'cart-item-row';
                row.style.marginBottom = '12px';
                row.innerHTML = `
                    <div class="cart-item-details">
                        <span class="cart-item-title">${item.name}</span>
                        <span class="cart-item-price">${item.price} EGP</span>
                    </div>
                    <div class="cart-item-qty-control">
                        <button class="btn-qty btn-minus" data-item="${item.name}">-</button>
                        <span class="qty-val">${item.qty}</span>
                        <button class="btn-qty btn-plus" data-item="${item.name}">+</button>
                    </div>
                    <button class="btn-remove-item" data-item="${item.name}" aria-label="حذف الصنف">&times;</button>
                `;
                cartItemsContainer.appendChild(row);
            });

            if (cartSubtotalEl) cartSubtotalEl.textContent = `${subtotal} EGP`;
            
            if (cartCountBadge) {
                cartCountBadge.textContent = totalQty;
                cartCountBadge.classList.add('active');
            }
            if (chatbotCartCount) {
                chatbotCartCount.textContent = totalQty;
                chatbotCartCount.classList.add('active');
            }
            if (cartCheckoutBtn) cartCheckoutBtn.disabled = false;

            // Add Event Listeners to Cart Row Controls
            cartItemsContainer.querySelectorAll('.btn-minus').forEach(btn => {
                btn.addEventListener('click', () => changeQty(btn.getAttribute('data-item'), -1));
            });
            cartItemsContainer.querySelectorAll('.btn-plus').forEach(btn => {
                btn.addEventListener('click', () => changeQty(btn.getAttribute('data-item'), 1));
            });
            cartItemsContainer.querySelectorAll('.btn-remove-item').forEach(btn => {
                btn.addEventListener('click', () => removeFromCart(btn.getAttribute('data-item')));
            });
        }

        // Intercept Order Button Clicks
        const waBaseNumber = '201100251208';
        const orderWaButtons = document.querySelectorAll('.btn-order-wa');
        if (orderWaButtons) {
            orderWaButtons.forEach(button => {
                button.removeAttribute('href');
                button.style.cursor = 'pointer';
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    const itemName = button.getAttribute('data-item');
                    const itemPrice = button.getAttribute('data-price');
                    addToCart(itemName, itemPrice);
                });
            });
        }

        // Initialize cart from localStorage on page load
        try {
            const savedCart = localStorage.getItem('fatota_cart');
            if (savedCart) {
                cart = JSON.parse(savedCart);
                updateCartUI();
            }
        } catch (e) {
            console.error("Error loading cart:", e);
        }

        // ── Chatbot & Category Navigation ──────────────────────
        const greetMsg = 'أهلاً بيك في كافيه فطوطة! 🌿\nأنا فطوطة بوت، هساعدك تلاقي أي صنف أو تعرف سعره. اكتب اسم المنتج اللي بتدور عليه أو اختر من القائمة أدناه! 😊';

        const quickRepliesContainer = document.getElementById('chatbot-quick-replies');

        function setQuickReplies(replies) {
            if (!quickRepliesContainer) return;
            quickRepliesContainer.innerHTML = '';
            replies.forEach(rep => {
                const button = document.createElement('button');
                button.className = 'chatbot-chip';
                button.innerHTML = rep.text;
                button.addEventListener('click', () => {
                    rep.callback();
                });
                quickRepliesContainer.appendChild(button);
            });
        }

        const categoryMap = {
            "فروت سلاط 🥤": { catName: "فروت سلاط", concept: "sweet" },
            "كافي كورنر ☕": { catName: "كافي كورنر", concept: "sweet" },
            "هوت درينك 🍵": { catName: "هوت درينك", concept: "sweet" },
            "كوكتيلات فطوطة 🍹": { catName: "كوكتيلات فطوطة", concept: "sweet" },
            "ميلك شيك 🥤": { catName: "ميلك شيك", concept: "sweet" },
            "عصائر طبيعية 🍊": { catName: "عصائر فريش", concept: "sweet" },
            "سموزي 🍇": { catName: "سموزي", concept: "sweet" },
            "ميني بان كيك 🥞": { catName: "بان كيك", concept: "sweet" },
            "وافل 🧇": { catName: "وافل", concept: "sweet" },
            "سكليت 🍳": { catName: "سكليت", concept: "sweet" },
            "كريب حلو 🥞": { catName: "كريب حلو", concept: "sweet" },
            "برجر 🍔": { catName: "برجر", concept: "savory" },
            "كريب مالح 🌯": { catName: "كريب مالح", concept: "savory" },
            "ساندويتش 🥪": { catName: "ساندويتش", concept: "savory" },
            "باستا 🥘": { catName: "باستا", concept: "savory" },
            "كساديا 🌮": { catName: "كساديا", concept: "savory" },
            "تورتيلا 🫓": { catName: "تورتيلا", concept: "savory" },
            "ميكس 🍱": { catName: "ميكس", concept: "savory" },
            "أطباق جانبية 🍟": { catName: "أطباق جانبية", concept: "savory" },
            "إضافات ➕": { catName: "إضافات", concept: "savory" }
        };

        function showSweetCategories() {
            addMsg("اختر قسم من أقسام **منيو الحلو 🍰** لتصفح أصنافه:", "bot");
            const sweetReplies = [
                { text: "فروت سلاط 🥤", callback: () => showCategoryItems("فروت سلاط 🥤") },
                { text: "كافي كورنر ☕", callback: () => showCategoryItems("كافي كورنر ☕") },
                { text: "هوت درينك 🍵", callback: () => showCategoryItems("هوت درينك 🍵") },
                { text: "كوكتيلات فطوطة 🍹", callback: () => showCategoryItems("كوكتيلات فطوطة 🍹") },
                { text: "ميلك شيك 🥤", callback: () => showCategoryItems("ميلك شيك 🥤") },
                { text: "عصائر طبيعية 🍊", callback: () => showCategoryItems("عصائر طبيعية 🍊") },
                { text: "سموزي 🍇", callback: () => showCategoryItems("سموزي 🍇") },
                { text: "ميني بان كيك 🥞", callback: () => showCategoryItems("ميني بان كيك 🥞") },
                { text: "وافل 🧇", callback: () => showCategoryItems("وافل 🧇") },
                { text: "سكليت 🍳", callback: () => showCategoryItems("سكليت 🍳") },
                { text: "كريب حلو 🥞", callback: () => showCategoryItems("كريب حلو 🥞") },
                { text: "رجوع للبداية ↩️", callback: () => resetToGreeting() }
            ];
            setQuickReplies(sweetReplies);
        }

        function showSavoryCategories() {
            addMsg("اختر قسم من أقسام **منيو الحادق 🍔** لتصفح أصنافه:", "bot");
            const savoryReplies = [
                { text: "برجر 🍔", callback: () => showCategoryItems("برجر 🍔") },
                { text: "كريب مالح 🌯", callback: () => showCategoryItems("كريب مالح 🌯") },
                { text: "ساندويتش 🥪", callback: () => showCategoryItems("ساندويتش 🥪") },
                { text: "باستا 🥘", callback: () => showCategoryItems("باستا 🥘") },
                { text: "كساديا 🌮", callback: () => showCategoryItems("كساديا 🌮") },
                { text: "تورتيلا 🫓", callback: () => showCategoryItems("تورتيلا 🫓") },
                { text: "ميكس 🍱", callback: () => showCategoryItems("ميكس 🍱") },
                { text: "أطباق جانبية 🍟", callback: () => showCategoryItems("أطباق جانبية 🍟") },
                { text: "إضافات ➕", callback: () => showCategoryItems("إضافات ➕") },
                { text: "رجوع للبداية ↩️", callback: () => resetToGreeting() }
            ];
            setQuickReplies(savoryReplies);
        }

        function showConceptOptions(concept) {
            const replies = [];
            if (concept === 'sweet') {
                replies.push({ text: "أقسام الحلو 🍰", callback: () => showSweetCategories() });
            } else {
                replies.push({ text: "أقسام الحادق 🍔", callback: () => showSavoryCategories() });
            }
            replies.push({ text: "البداية ↩️", callback: () => resetToGreeting() });
            setQuickReplies(replies);
        }

        function showCategoryItems(categoryLabel) {
            const mapped = categoryMap[categoryLabel];
            if (!mapped) return;
            
            const catName = mapped.catName;
            const concept = mapped.concept;
            
            let items = [];
            if (categoryLabel === "عصائر طبيعية 🍊") {
                items = menuDB.filter(it => (it.cat === "عصائر فريش" || it.cat === "عصائر فردية") && it.concept === concept);
            } else {
                items = menuDB.filter(it => it.cat === catName && it.concept === concept);
            }
            
            if (items.length === 0) {
                addMsg(`لا توجد أصناف حالياً في قسم ${categoryLabel}`, 'bot');
                return;
            }
            
            let msgContent = `أصناف قسم <b>${categoryLabel}</b>:<br><br>`;
            msgContent += `<div class="chatbot-menu-items-list" style="display:flex; flex-direction:column; gap:10px; text-align:right;">`;
            
            items.forEach(it => {
                const priceText = it.price ? `${it.price} EGP` : 'اسأل الكاشير';
                msgContent += `
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px dashed rgba(61,28,2,0.15); padding-bottom:6px; width:100%;">
                        <span style="font-size:0.88rem; font-weight:700; color:#3d1c02; text-align:right; flex-grow:1;">${it.name} (${priceText})</span>
                        ${it.price ? `<button class="btn-chat-add" data-item="${it.name}" data-price="${it.price}" style="background:linear-gradient(135deg, #00A859, #00C86C); color:#fff; border:none; padding:4px 10px; border-radius:15px; font-size:0.75rem; font-weight:700; cursor:pointer; box-shadow:0 2px 5px rgba(0,168,89,0.2); margin-right:10px; white-space:nowrap;">أضف 🛒</button>` : ''}
                    </div>
                `;
            });
            msgContent += `</div>`;
            
            addMsg(msgContent, 'bot');
            showConceptOptions(concept);
        }

        function resetToGreeting() {
            addMsg(greetMsg, 'bot');
            const mainReplies = [
                { text: "منيو الحلو 🍰", callback: () => showSweetCategories() },
                { text: "منيو الحادق 🍔", callback: () => showSavoryCategories() }
            ];
            setQuickReplies(mainReplies);
        }

        // Add event delegation on #chatbot-body for "أضف 🛒" button inside chat messages
        if (chatbotMessages) {
            chatbotMessages.addEventListener('click', (e) => {
                if (e.target && e.target.classList.contains('btn-chat-add')) {
                    const itemName = e.target.getAttribute('data-item');
                    const itemPrice = e.target.getAttribute('data-price');
                    addToCart(itemName, itemPrice);
                    
                    const originalText = e.target.innerHTML;
                    e.target.innerHTML = 'تم ✅';
                    e.target.style.background = '#F3B11B';
                    setTimeout(() => {
                        e.target.innerHTML = originalText;
                        e.target.style.background = 'linear-gradient(135deg, #00A859, #00C86C)';
                    }, 1000);
                }
            });
        }

        // ── Chatbot Functions ──────────────────────────────────
        function addMsg(text, sender = 'bot') {
            const wrapper = document.createElement('div');
            wrapper.className = `chatbot-msg-wrapper ${sender}`;
            const bubble = document.createElement('div');
            bubble.className = 'chatbot-msg';
            bubble.innerHTML = text.replace(/\n/g,'<br>');
            wrapper.appendChild(bubble);
            chatbotMessages.appendChild(wrapper);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
        }

        function searchMenu(query) {
            const q = query.trim().toLowerCase();
            if (!q) return null;
            const results = menuDB.filter(item =>
                item.name.toLowerCase().includes(q) ||
                item.cat.toLowerCase().includes(q)
            );
            return results;
        }

        function buildReply(query) {
            const greetWords = ['اهلا','أهلا','هاي','مرحبا','مرحباً','سلام','هلو','hi','hello'];
            if (greetWords.some(w => query.toLowerCase().includes(w))) {
                return greetMsg;
            }
            if (query.includes('اطلب') || query.includes('طلب') || query.includes('عايز')) {
                return 'لطلب أي صنف اضغط على زرار <b>اطلب الآن</b> في الكارت اللي جنب اسمه 📲، أو كلمنا على واتساب مباشرة!';
            }
            const results = searchMenu(query);
            if (!results || results.length === 0) {
                return `مش لاقيتش "<b>${query}</b>" في المنيو 😅<br>جرب تكتب جزء من الاسم، أو تسألني عن قسم معين زي: <i>ميلك شيك، برجر، كوفي كورنر</i> وغيرها.`;
            }
            if (results.length === 1) {
                const it = results[0];
                const priceText = it.price ? `السعر: <b>${it.price} EGP</b>` : 'السعر: <b>اسأل الكاشير</b>';
                return `وجدت: <b>${it.name}</b><br>القسم: ${it.cat}<br>${priceText} ✅`;
            }
            let reply = `لقيت <b>${results.length}</b> نتيجة:<br><br>`;
            const show = results.slice(0, 8);
            show.forEach(it => {
                const pr = it.price ? `${it.price} EGP` : 'اسأل الكاشير';
                reply += `🔸 <b>${it.name}</b> — ${pr} (قسم ${it.cat})<br>`;
            });
            if (results.length > 8) reply += `<br>... و${results.length - 8} نتيجة أخرى. دقق البحث!`;
            return reply;
        }

        function handleUserMsg() {
            const text = chatbotInput.value.trim();
            if (!text) return;
            
            addMsg(text, 'user');
            chatbotInput.value = '';
            
            if (checkoutState !== 'idle') {
                setTimeout(() => handleCheckoutStep(text), 320);
            } else {
                setTimeout(() => addMsg(buildReply(text), 'bot'), 320);
            }
        }

        // ── Checkout Wizard Logic ──────────────────────────────
        function startCheckout() {
            checkoutState = 'asking_delivery_type';
            checkoutData = { deliveryType: '', name: '', address: '' };
            
            // Close cart drawer
            toggleCart(false);
            
            // Open chatbot window
            const isHidden = chatbotWindow.getAttribute('aria-hidden') !== 'false';
            if (isHidden) {
                chatbotWindow.setAttribute('aria-hidden', 'false');
            }
            
            addMsg("لقد اخترت تأكيد طلبك 🛒.<br>هل ترغب في <b>توصيل الطلب 🛵</b> أم <b>الاستلام من الكافيه ☕</b>؟", "bot");
            
            const replies = [
                { text: "توصيل دليفري 🛵", callback: () => handleCheckoutStep("توصيل دليفري 🛵") },
                { text: "استلام من الكافيه ☕", callback: () => handleCheckoutStep("استلام من الكافيه ☕") }
            ];
            setQuickReplies(replies);
        }

        function handleCheckoutStep(input) {
            const q = input.trim();
            if (!q) return;

            // If we are Ask Delivery Type
            if (checkoutState === 'asking_delivery_type') {
                if (q.includes("توصيل") || q.includes("دليفري")) {
                    checkoutData.deliveryType = "توصيل دليفري 🛵";
                } else if (q.includes("استلام") || q.includes("كافيه")) {
                    checkoutData.deliveryType = "استلام من الكافيه ☕";
                } else {
                    checkoutData.deliveryType = q;
                }
                
                checkoutState = 'asking_name';
                addMsg("تمام! حابين نعرف الاسم الكريم لتسجيل الطلب؟ 👤", "bot");
                setQuickReplies([]);
                
            } else if (checkoutState === 'asking_name') {
                checkoutData.name = q;
                
                if (checkoutData.deliveryType.includes("توصيل")) {
                    checkoutState = 'asking_address';
                    addMsg("شكراً لك. ممكن تفاصيل العنوان بالكامل لتوصيل الطلب؟ 📍", "bot");
                    setQuickReplies([]);
                } else {
                    generateOrderSummary();
                }
                
            } else if (checkoutState === 'asking_address') {
                checkoutData.address = q;
                generateOrderSummary();
            }
        }

        function generateOrderSummary() {
            checkoutState = 'idle';
            
            let itemsText = '';
            let subtotal = 0;
            
            cart.forEach(item => {
                const total = item.price * item.qty;
                subtotal += total;
                itemsText += `🔸 *${item.name}* x${item.qty} (${total} EGP)\n`;
            });
            
            const isDelivery = checkoutData.deliveryType.includes("توصيل");
            const addressValue = isDelivery ? checkoutData.address : "استلام من الكافيه ☕";
            
            let summaryHtml = `
                <div class="order-summary-card" style="text-align:right; direction:rtl;">
                    <h4 style="margin:0 0 8px 0; color:#855325; font-size:0.95rem; border-bottom:1px solid #eee; padding-bottom:5px;">ملخص طلبك 📋</h4>
                    <ul class="order-summary-list" style="margin:0 0 10px 0; padding:0; list-style:none;">
            `;
            cart.forEach(item => {
                summaryHtml += `
                    <li style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.85rem;">
                        <span>${item.name} x${item.qty}</span>
                        <span>${item.price * item.qty} EGP</span>
                    </li>
                `;
            });
            summaryHtml += `
                    </ul>
                    <div class="order-summary-totals" style="border-top:1px solid #eee; padding-top:5px; font-weight:700; font-size:0.85rem;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                            <span>الإجمالي:</span>
                            <span style="color:#c59b27;">${subtotal} EGP</span>
                        </div>
                        <div style="font-size:0.8rem; color:#855325; margin-top:5px; border-top:1px dashed #eee; padding-top:5px;">
                            طريقة الاستلام: ${checkoutData.deliveryType}
                        </div>
                        <div style="font-size:0.8rem; color:#855325;">
                            الاسم: ${checkoutData.name}
                        </div>
                        <div style="font-size:0.8rem; color:#855325;">
                            العنوان: ${addressValue}
                        </div>
                    </div>
                </div>
            `;
            
            addMsg(`تم تجهيز طلبك بنجاح يا أستاذ/ة ${checkoutData.name}! 🎉<br>${summaryHtml}<br>اضغط على الزر أدناه لإرسال الطلب مباشرة وتأكيده عبر واتساب كافيه فطوطة 📲👇`, "bot");
            
            // Format WhatsApp Message exactly as requested by user
            let waMessage = `مرحبا فاطوطه ☕\nطلب جديد من الموقع 🛒\n\n`;
            waMessage += `*تفاصيل الطلب :*\n${itemsText}\n`;
            waMessage += `*بيانات العميل :*\n`;
            waMessage += `الاسم : ${checkoutData.name}\n`;
            waMessage += `العنوان : ${addressValue}\n`;
            
            const encodedText = encodeURIComponent(waMessage);
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            const waHref = isMobile 
                ? `whatsapp://send?phone=${waBaseNumber}&text=${encodedText}`
                : `https://wa.me/${waBaseNumber}?text=${encodedText}`;
                
            const replies = [
                {
                    text: "إرسال للواتساب 📲",
                    callback: () => {
                        // Record Order in Analytics
                        recordOrderTracking({
                            orderId: 'ORD-' + Date.now().toString().slice(-6),
                            customerName: checkoutData.name,
                            deliveryType: checkoutData.deliveryType,
                            address: addressValue,
                            totalAmount: subtotal,
                            items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price }))
                        });

                        window.open(waHref, '_blank');
                        cart = [];
                        saveCart();
                        updateCartUI();
                        resetToGreeting();
                    }
                },
                {
                    text: "إلغاء الطلب ❌",
                    callback: () => {
                        addMsg("تم إلغاء الطلب بنجاح. يمكنك مواصلة تصفح المنيو!", "bot");
                        resetToGreeting();
                    }
                }
            ];
            setQuickReplies(replies);
        }

        // ── Chatbot Listeners ──────────────────────────────────
        chatbotToggle.addEventListener('click', () => {
            const isHidden = chatbotWindow.getAttribute('aria-hidden') !== 'false';
            chatbotWindow.setAttribute('aria-hidden', isHidden ? 'false' : 'true');
            if (isHidden && chatbotMessages.children.length === 0) {
                resetToGreeting();
            }
        });

        if (chatbotClose) {
            chatbotClose.addEventListener('click', () => chatbotWindow.setAttribute('aria-hidden', 'true'));
        }

        
        // ── Chatbot Admin Shortcut ─────────────────────────────
        const origHandleUserMsg = handleUserMsg;
        handleUserMsg = function() {
            const val = chatbotInput.value.toLowerCase().trim();
            if (val === 'admin' || val === 'john' || val === 'الداشبورد') {
                addMsg(val, 'user');
                chatbotInput.value = '';
                addMsg('جاري التحويل لصفحة الإدارة والتحليلات السرية لـ john... 👑🔑', 'bot');
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 1000);
                return;
            }
            origHandleUserMsg();
        };

        // Header Title Double-click Shortcut
        const brandTitle = document.querySelector('.brand-text');
        if (brandTitle) {
            brandTitle.addEventListener('dblclick', () => {
                window.location.href = 'admin.html';
            });
        }

        chatbotSend.addEventListener('click', handleUserMsg);
        chatbotInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') handleUserMsg();
        });

        if (cartCheckoutBtn) {
            cartCheckoutBtn.addEventListener('click', () => {
                startCheckout();
            });
        }
    }

    window.recordOrderTracking = function(orderData) {
        const timestamp = Date.now();
        const dateStr = new Date().toISOString().split('T')[0];

        // 1. Send to Express Server API if active
        fetch('/api/track-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                orderId: orderData.orderId,
                customerName: orderData.customerName,
                deliveryType: orderData.deliveryType,
                address: orderData.address,
                totalAmount: orderData.totalAmount,
                items: orderData.items
            })
        }).catch(err => {}); // Silent non-blocking fail

        // 2. Sync to localStorage for standalone client analytics fallback
        try {
            const rawOrders = localStorage.getItem('fatota_analytics_orders');
            const orders = rawOrders ? JSON.parse(rawOrders) : [];
            orders.push({
                id: timestamp,
                order_id: orderData.orderId,
                customer_name: orderData.customerName,
                delivery_type: orderData.deliveryType,
                address: orderData.address,
                total_amount: orderData.totalAmount,
                items_json: JSON.stringify(orderData.items),
                timestamp: timestamp,
                date_str: dateStr
            });
            if (orders.length > 500) orders.shift();
            localStorage.setItem('fatota_analytics_orders', JSON.stringify(orders));
        } catch (e) {}
    }


    // ==========================================================================
    // Secret 3-Click Admin Shortcut on Copyright Footer ("جميع الحقوق محفوظة")
    // ==========================================================================
    const secretFooterTrigger = document.getElementById('secret-admin-trigger') || document.querySelector('.footer-bottom');
    if (secretFooterTrigger) {
        let footerClickCount = 0;
        let footerClickTimer = null;

        secretFooterTrigger.addEventListener('click', (e) => {
            footerClickCount++;
            if (footerClickCount === 1) {
                footerClickTimer = setTimeout(() => {
                    footerClickCount = 0;
                }, 1500); // 1.5 second window for 3 clicks
            } else if (footerClickCount >= 3) {
                clearTimeout(footerClickTimer);
                footerClickCount = 0;
                // Redirect admin john directly to admin.html
                window.location.href = 'admin.html';
            }
        });
    }

});