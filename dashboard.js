<script type="text/javascript" src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"></script>

    
        // --- Google Translate Initialization ---
        function googleTranslateElementInit() {
            new google.translate.TranslateElement({
                pageLanguage: 'en',
                includedLanguages: 'en,hi,pa', // English, Hindi, Punjabi
                layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
                autoDisplay: false
            }, 'google_translate_element');
        }

        document.addEventListener('DOMContentLoaded', function () {
            // --- Sidebar Toggle ---
            const mobileMenuButton = document.getElementById('mobile-menu-button');
            const sidebar = document.getElementById('sidebar');
            const sidebarLinks = document.querySelectorAll('#sidebar-nav a');

            mobileMenuButton.addEventListener('click', () => {
                sidebar.classList.toggle('-translate-x-full');
            });

            // Close sidebar on link click for mobile
            sidebarLinks.forEach(link => {
                link.addEventListener('click', () => {
                    if (window.innerWidth < 768) { // md breakpoint
                        sidebar.classList.add('-translate-x-full');
                    }
                });
            });

            // --- Active Sidebar Link on Scroll ---
            const sections = document.querySelectorAll('section[id]');
            const navLinks = document.querySelectorAll('.sidebar-link');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        navLinks.forEach(link => {
                            link.classList.remove('sidebar-link-active');
                            if (link.getAttribute('href').substring(1) === entry.target.id) {
                                link.classList.add('sidebar-link-active');
                            }
                        });
                    }
                });
            }, { rootMargin: "-50% 0px -50% 0px" });

            sections.forEach(section => {
                observer.observe(section);
            });

            // --- Online/Offline Status ---
            const body = document.body;
            const statusIcon = document.getElementById('online-status-icon');
            const statusText = document.getElementById('online-status-text');

            function handleOnlineStatus() {
                const isOnline = navigator.onLine;
                if (isOnline) {
                    body.classList.remove('is-offline');
                    statusIcon.classList.remove('bg-red-500');
                    statusIcon.classList.add('bg-green-500');
                    statusText.textContent = 'Online & Synced';
                } else {
                    body.classList.add('is-offline');
                    statusIcon.classList.remove('bg-green-500');
                    statusIcon.classList.add('bg-red-500');
                    statusText.textContent = 'Offline Mode';
                }
            }
            
            window.addEventListener('online', handleOnlineStatus);
            window.addEventListener('offline', handleOnlineStatus);

            // --- Live Doctor Status ---
            const doctorStatusBadge = document.getElementById('doctor-status-badge');
            setInterval(() => {
                const isAvailable = Math.random() > 0.3;
                if (!doctorStatusBadge) return;
                const statusSpan = doctorStatusBadge.querySelector('span:last-child');
                const pingSpan = doctorStatusBadge.querySelector('span:first-child');
                
                if(isAvailable) {
                    pingSpan.classList.remove('bg-red-400');
                    pingSpan.classList.add('bg-green-400');
                    statusSpan.textContent = 'Doctor Available';
                } else {
                    pingSpan.classList.remove('bg-green-400');
                    pingSpan.classList.add('bg-red-400');
                    statusSpan.textContent = 'Doctor Busy';
                }
            }, 5000);

            // --- Initial calls ---
            handleOnlineStatus();
        });
    const track = document.querySelector('.carousel-track');
const prevBtn = document.querySelector('.carousel-btn.prev');
const nextBtn = document.querySelector('.carousel-btn.next');
const cards = document.querySelectorAll('.carousel-card');

let currentIndex = 0;
const cardWidth = cards[0].offsetWidth + 20; // width + gap
const visibleCards = Math.floor(document.querySelector('.carousel-container').offsetWidth / cardWidth);
const maxIndex = cards.length - visibleCards;

function updateCarousel() {
  track.style.transform = translateX(${-currentIndex * cardWidth}px);
}

nextBtn.addEventListener('click', () => {
  if (currentIndex < maxIndex) {
    currentIndex++;
    updateCarousel();
  }
});

prevBtn.addEventListener('click', () => {
  if (currentIndex > 0) {
    currentIndex--;
    updateCarousel();
  }
});
// Auto update copyright year
document.getElementById("year").textContent = new Date().getFullYear();