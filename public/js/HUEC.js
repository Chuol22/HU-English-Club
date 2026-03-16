// ================= GLOBAL VARIABLES =================
let eventsData = [];

// ================= CUSTOM CURSOR =================
        const cursor = document.querySelector('.cursor');
        if (cursor) {
            document.addEventListener('mousemove', (e) => {
                cursor.style.left = e.clientX + 'px';
                cursor.style.top = e.clientY + 'px';
            });

            const hoverElements = document.querySelectorAll('a, button, .search-trigger, .menu-toggle, .close-overlay, .suggestion-item');
            hoverElements.forEach(el => {
                el.addEventListener('mouseenter', () => {
                    cursor.style.transform = 'translate(-50%, -50%) scale(2)';
                });
                el.addEventListener('mouseleave', () => {
                    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
                });
            });
        }

        // ================= NAVBAR SCROLL EFFECT =================
        const navbar = document.querySelector('.navbar');
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-link');

        window.addEventListener('scroll', () => {
            if (navbar) {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            }

            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 150;
                const sectionHeight = section.clientHeight;
                if (pageYOffset >= sectionTop && pageYOffset < sectionTop + sectionHeight) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + current) {
                    link.classList.add('active');
                }
            });
        });

        // ================= MOBILE MENU TOGGLE =================
            const menuToggle = document.getElementById('menuToggle');
            const navLinksContainer = document.querySelector('.nav-links');

        if (menuToggle && navLinksContainer) {
                menuToggle.addEventListener('click', () => {
                    navLinksContainer.classList.toggle('show');
                });

                navLinks.forEach(link => {
                    link.addEventListener('click', () => {
                        navLinksContainer.classList.remove('show');
                    });
                });
            }

// ================= SCROLL PROGRESS BAR =================
const progressBar = document.querySelector('.progress-bar');
window.addEventListener('scroll', () => {
    if (progressBar) {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = progress + '%';
    }
});

// ================= PAGE TRANSITION =================
const pageTransition = document.querySelector('.page-transition');
if (pageTransition) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            pageTransition.classList.add('hide');
        }, 500);
    });
}

// ================= APPS SCRIPT API CONFIG =================
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby-G2wIJGONZc-fUVihU8tLE1DOQCWzLnMCSv1s1CkxfIURHwgrqgH4tz163ZEp39AX/exec";

// ================= SEARCH OVERLAY =================
const searchTrigger = document.getElementById('searchTrigger');
const searchOverlay = document.getElementById('searchOverlay');
const closeOverlayBtn = document.getElementById('closeOverlayBtn');
const overlayInput = document.getElementById('overlaySearchInput');
const suggestionsPanel = document.getElementById('suggestionsPanel');
const overlaySearchBtn = document.getElementById('overlaySearchBtn');

function openOverlay() {
    if (searchOverlay && overlayInput) {
        searchOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        overlayInput.focus();
        setTimeout(() => {
            if (suggestionsPanel) suggestionsPanel.classList.add('visible');
        }, 150);
    }
}

function closeOverlay() {
    if (searchOverlay) {
        searchOverlay.classList.remove('active');
        document.body.style.overflow = '';
        if (suggestionsPanel) suggestionsPanel.classList.remove('visible');
    }
}

if (searchTrigger) {
    searchTrigger.addEventListener('click', openOverlay);
}

if (closeOverlayBtn) {
    closeOverlayBtn.addEventListener('click', closeOverlay);
}

if (searchOverlay) {
    searchOverlay.addEventListener('click', (e) => {
        if (e.target === searchOverlay) {
            closeOverlay();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchOverlay?.classList.contains('active')) {
        closeOverlay();
    }
});

if (overlayInput) {
    overlayInput.addEventListener('focus', () => {
        if (suggestionsPanel) suggestionsPanel.classList.add('visible');
    });

    overlayInput.addEventListener('blur', () => {
        setTimeout(() => {
            if (!suggestionsPanel?.contains(document.activeElement)) {
                suggestionsPanel?.classList.remove('visible');
            }
        }, 200);
    });
}

// Static suggestion items
const suggestionItems = document.querySelectorAll('.suggestion-item');
suggestionItems.forEach(item => {
    item.addEventListener('click', function() {
        const text = this.innerText.trim();
        if (overlayInput) overlayInput.value = text;
        alert(`🔍 Searching for "${text}"`);
        closeOverlay();
    });
});

if (overlaySearchBtn && overlayInput) {
    overlaySearchBtn.addEventListener('click', () => {
        const query = overlayInput.value.trim();
        if (query) {
            alert(`🔍 Searching for "${query}"`);
            closeOverlay();
        } else {
            alert('Please enter a search term');
        }
    });

    overlayInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            overlaySearchBtn.click();
        }
    });
}

// ================= EVENTS FUNCTIONALITY =================
const eventsContainer = document.getElementById('eventsContainer');
const filterButtons = document.querySelectorAll('.event-filters button');
const modal = document.getElementById('eventModal');
const modalTitle = document.getElementById('modalTitle');
const modalDate = document.getElementById('modalDate');
const modalVenue = document.getElementById('modalVenue');
const modalDescription = document.getElementById('modalDescription');
const modalRegister = document.getElementById('modalRegister');

// Fetch real events from Apps Script
async function fetchEvents() {
    if (!eventsContainer) return;
    
    // Show loading state
    eventsContainer.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading events...</div>';
    
    try {
        const response = await fetch(`${APPS_SCRIPT_URL}?action=getEvents`);
        const data = await response.json();
        
        if (data && data.status === 'success' && Array.isArray(data.data)) {
            eventsData = data.data; // Update global variable
            displayEvents(eventsData);
        } else {
            console.warn('Invalid data format, using sample events');
            eventsData = getSampleEvents();
            displayEvents(eventsData);
        }
    } catch (error) {
        console.error('Error fetching events:', error);
        eventsContainer.innerHTML = '<p class="error-message">Unable to load events. Please refresh the page.</p>';
        // Fallback to sample events
        eventsData = getSampleEvents();
        displayEvents(eventsData);
    }
}

// Sample events as fallback
function getSampleEvents() {
    return [
        { title: 'Debate Night: Technology & Society', date: '2025-05-15', venue: 'Main Hall', category: 'debate', description: 'Join us for a lively debate on the impact of technology on modern society.', register: '#' },
        { title: 'Poetry Workshop', date: '2025-05-20', venue: 'Room 101', category: 'workshop', description: 'Learn the art of poetry writing from published poets.', register: '#' },
        { title: 'English Café Social', date: '2025-05-25', venue: 'Student Lounge', category: 'social', description: 'Casual conversation practice with fellow members.', register: '#' },
        { title: 'Spelling Bee Competition', date: '2025-06-02', venue: 'Auditorium', category: 'debate', description: 'Test your spelling skills and win prizes.', register: '#' },
        { title: 'Pronunciation Workshop', date: '2025-06-10', venue: 'Language Lab', category: 'workshop', description: 'Improve your accent and clarity.', register: '#' },
        { title: 'Movie Night: English Classics', date: '2025-06-15', venue: 'Media Room', category: 'social', description: 'Watch and discuss classic English films.', register: '#' }
    ];
}

function displayEvents(events) {
    const eventsContainer = document.getElementById('eventsContainer');
    if (!eventsContainer) return;
    
    if (!events || events.length === 0) {
        eventsContainer.innerHTML = '<p class="no-events">No upcoming events at this time.</p>';
        return;
    }
    
    eventsContainer.innerHTML = '';
    
    events.forEach(event => {
        // SAFE: Extract with fallbacks for any property name variation
        const title = event.title || event.Title || event.TITLE || event.name || "Untitled Event";
        const date = event.date || event.Date || event.DATE || "Date TBA";
        const venue = event.venue || event.Venue || event.VENUE || event.location || "Venue TBA";
        const description = event.description || event.Description || event.DESC || "No description available";
        const category = event.category || event.Category || "general";
        
        // Format date properly
        let formattedDate = "Date TBA";
        if (date && date !== "Date TBA") {
            try {
                formattedDate = new Date(date).toDateString();
                if (formattedDate === "Invalid Date") {
                    formattedDate = date; // Use original if invalid
                }
            } catch {
                formattedDate = date;
            }
        }
        
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `
            <h3>${escapeHtml(title)}</h3>
            <p><strong>Date:</strong> ${escapeHtml(formattedDate)}</p>
            <p><strong>Venue:</strong> ${escapeHtml(venue)}</p>
            <button class="details-btn">View Details</button>
        `;
        
        const btn = card.querySelector('.details-btn');
        btn.addEventListener('click', () => {
            openModal({
                title: title,
                date: formattedDate,
                venue: venue,
                description: description,
                register: event.register || event.Register || event.link || '#'
            });
        });
        
        eventsContainer.appendChild(card);
    });
}

// Update openModal function
function openModal(event) {
    if (!modal) return;
    
    modalTitle.textContent = event?.title || 'Event Details';
    modalDate.textContent = 'Date: ' + (event?.date || 'TBA');
    modalVenue.textContent = 'Venue: ' + (event?.venue || 'TBA');
    modalDescription.textContent = event?.description || 'No description available.';
    modalRegister.href = event?.register || '#';
    
    modal.classList.add('show');
}

// Filter events
if (filterButtons.length > 0) {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filter = button.dataset.filter;
            const filtered = filter === 'all' ? eventsData : eventsData.filter(e => e.category === filter);
            displayEvents(filtered);
        });
    });
}

// Close modal
document.querySelector('.close-modal')?.addEventListener('click', () => {
    if (modal) modal.classList.remove('show');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
    }
});

// ================= MEMBERSHIP FORM =================
const memberForm = document.getElementById('memberForm');
if (memberForm) {
    memberForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // SAFE: Get values with fallbacks
        const data = {
            id: document.getElementById('id')?.value?.trim() || '',
            name: document.getElementById('name')?.value?.trim() || '',
            sex: document.getElementById('sex')?.value || '',
            role: document.getElementById('role')?.value?.trim() || 'Student',
            department: document.getElementById('department')?.value?.trim() || '',
            email: document.getElementById('email')?.value?.trim() || '',
            phone: document.getElementById('phone')?.value?.trim() || '',
            year: document.getElementById('year')?.value?.trim() || new Date().getFullYear().toString()
        };

        // Validate required fields
        if (!data.name || !data.email) {
            alert('Please fill in all required fields');
            return;
        }

        const submitBtn = memberForm.querySelector('button[type="submit"]');
        const originalText = submitBtn?.textContent || 'Register';
        
        if (submitBtn) {
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;
        }

        try {
            await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            alert('✅ Registration submitted successfully! We will contact you soon.');
            memberForm.reset();
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error submitting form. Please try again or contact us directly.');
        } finally {
            if (submitBtn) {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        }
    });
}

// ================= CONTACT FORM =================
const contactForm = document.getElementById('contactForm');
const statusMsg = document.getElementById('status');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            name: contactForm.querySelector('[name="name"]')?.value || '',
            email: contactForm.querySelector('[name="email"]')?.value || '',
            subject: contactForm.querySelector('[name="subject"]')?.value || '',
            message: contactForm.querySelector('[name="message"]')?.value || ''
        };

        try {
            await fetch(APPS_SCRIPT_URL + '?action=contact', {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            
            if (statusMsg) {
                statusMsg.textContent = 'Thank you! Your message has been sent.';
                statusMsg.style.color = 'green';
            }
            contactForm.reset();
        } catch (error) {
            console.error('Error:', error);
            if (statusMsg) {
                statusMsg.textContent = 'Error sending message. Please try again.';
                statusMsg.style.color = 'red';
            }
        }
    });
}

// ================= ANNOUNCEMENTS =================
async function fetchAnnouncements() {
    const container = document.getElementById('announcementsContainer');
    if (!container) return;
    
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading announcements...</div>';
    
    try {
        const response = await fetch(`${APPS_SCRIPT_URL}?action=getAnnouncements`);
        const data = await response.json();
        
        if (data && data.status === 'success' && Array.isArray(data.data)) {
            displayAnnouncements(data.data);
        } else {
            displayAnnouncements(getSampleAnnouncements());
        }
    } catch (error) {
        console.error('Error fetching announcements:', error);
        displayAnnouncements(getSampleAnnouncements());
    }
}

function displayAnnouncements(announcements) {
    const container = document.getElementById('announcementsContainer');
    if (!container) return;
    
    if (!announcements || announcements.length === 0) {
        container.innerHTML = '<p class="no-announcements">No announcements at this time.</p>';
        return;
    }
    
    container.innerHTML = '';
    
    announcements.slice(0, 3).forEach(ann => {
        const title = ann?.title || 'Announcement';
        const content = ann?.content || ann?.description || 'No content';
        const date = ann?.date ? new Date(ann.date).toLocaleDateString() : 'Date TBA';
        const author = ann?.author || 'HUEC Admin';
        const priority = ann?.priority || 'normal';
        
        const card = document.createElement('div');
        card.className = `announcement-card priority-${priority}`;
        card.innerHTML = `
            <div class="announcement-badge badge-${priority}">${priority}</div>
            <span class="announcement-category">${escapeHtml(ann?.category || 'general')}</span>
            <h3 class="announcement-title">${escapeHtml(title)}</h3>
            <p class="announcement-content">${escapeHtml(content.substring(0, 150))}${content.length > 150 ? '...' : ''}</p>
            <div class="announcement-meta">
                <span><i class="fas fa-user"></i> ${escapeHtml(author)}</span>
                <span><i class="fas fa-calendar"></i> ${escapeHtml(date)}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

function getSampleAnnouncements() {
    return [
        {
            title: "Welcome to HUEC 2026!",
            content: "We're excited to announce the start of our new academic year activities.",
            date: new Date().toISOString().split('T')[0],
            category: "general",
            author: "HUEC President",
            priority: "high"
        },
        {
            title: "Debate Competition Registration Open",
            content: "Register now for the inter-university debate competition.",
            date: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
            category: "event",
            author: "Events Coordinator",
            priority: "high"
        }
    ];
}

// ================= ENHANCED SEARCH =================
async function searchContent(query) {
    if (!query || query.trim() === '') {
        return [];
    }
    
    try {
        const response = await fetch(`${APPS_SCRIPT_URL}?action=search&q=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.status === 'success' && data.data) {
            return data.data;
        } else {
            return [];
        }
    } catch (error) {
        console.error('Search error:', error);
        return [];
    }
}

async function updateSearchSuggestions(query) {
    if (!suggestionsPanel) return;
    
    if (!query || query.length < 2) {
        suggestionsPanel.innerHTML = `
            <div class="suggestion-item" data-suggest="Debate night"><i class="fas fa-gavel"></i> Debate night</div>
            <div class="suggestion-item" data-suggest="Poetry submission"><i class="fas fa-feather"></i> Poetry submission</div>
            <div class="suggestion-item" data-suggest="Workshop schedule"><i class="fas fa-chalkboard"></i> Workshop schedule</div>
            <div class="suggestion-item" data-suggest="Spelling bee rules"><i class="fas fa-spell-check"></i> Spelling bee rules</div>
        `;
        return;
    }
    
    suggestionsPanel.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Searching...</div>';
    
    const results = await searchContent(query);
    
    if (results.length === 0) {
        suggestionsPanel.innerHTML = '<div class="no-results">No results found</div>';
        return;
    }
    
    suggestionsPanel.innerHTML = '';
    results.slice(0, 5).forEach(result => {
        const div = document.createElement('div');
        div.className = `suggestion-item search-result-item`;
        div.innerHTML = `
            <span class="result-type ${result.type}">${result.type}</span>
            <span class="result-title">${escapeHtml(result.title)}</span>
            <small>${result.date ? new Date(result.date).toLocaleDateString() : ''}</small>
        `;
        div.addEventListener('click', () => {
            if (overlayInput) overlayInput.value = result.title;
            if (result.link && result.link !== '#') {
                window.location.href = result.link;
            }
            closeOverlay();
        });
        suggestionsPanel.appendChild(div);
    });
}

function initializeSearchOverlay() {
    if (overlayInput) {
        overlayInput.addEventListener('input', debounce(async (e) => {
            await updateSearchSuggestions(e.target.value);
        }, 300));
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ================= UTILITY FUNCTIONS =================
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function setActiveLink() {
    const hash = window.location.hash || '#home';
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === hash) {
            link.classList.add('active');
        }
    });
}

// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
    fetchEvents();
    fetchAnnouncements();
    initializeSearchOverlay();
    setActiveLink();
    
    // Optional: fetch club stats
    // fetchClubStats();
});

window.addEventListener('hashchange', setActiveLink);
function containerCards() {
    const cards = document.querySelectorAll('.abc'); // Changed to select .abc elements
    
    cards.forEach(card => {
        const windowHeight = window.innerHeight;
        const cardTop = card.getBoundingClientRect().top;
        const triggerPoint = windowHeight - 100; // Trigger when card is 100px from bottom

        if (cardTop < triggerPoint) {
            card.classList.add('active');
        } else {
            // Optional: Remove class when scrolled past (uncomment if you want this behavior)
            // card.classList.remove('active');
        }
    });
}

// Run on scroll
window.addEventListener('scroll', containerCards);

// Run immediately to show cards that are already visible on page load
containerCards();

// Throttle the scroll event for better performance
let isScrolling = false;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            containerCards();
            isScrolling = false;
        });
        isScrolling = true;
    }
});