/*
Announcements functionality for ONE-TiP
Handles announcement loading, filtering, modal display, and user permissions
*/

document.addEventListener('DOMContentLoaded', function() {
    let currentAnnouncements = [];
    let filteredAnnouncements = [];
    let currentFilter = 'all';
    let userVouches = 0;
    let currentPage = 1;
    const itemsPerPage = 20;

    // Initialize announcements
    initializeAnnouncements();

    function initializeAnnouncements() {
        console.log('Initializing announcements page...');
        loadUserProfile();
        checkUserPermissions();
        setupEventListeners();
        loadAnnouncements();
    }

    function setupEventListeners() {
        // Filter buttons
        document.querySelectorAll('.announcement-filter-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.announcement-filter-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentFilter = this.dataset.filter;
                filterAndDisplayAnnouncements();
            });
        });

        // Create announcement button
        const createBtn = document.getElementById('createAnnouncementBtn');
        const createFirstBtn = document.getElementById('createFirstAnnouncement');
        
        if (createBtn) {
            createBtn.addEventListener('click', handleCreateAnnouncement);
        }
        
        if (createFirstBtn) {
            createFirstBtn.addEventListener('click', handleCreateAnnouncement);
        }

        // Close modal
        const closeModal = document.getElementById('closeAnnouncementModal');
        const dismissBtn = document.getElementById('dismissAnnouncementBtn');
        
        if (closeModal) closeModal.addEventListener('click', closeAnnouncementModal);
        if (dismissBtn) dismissBtn.addEventListener('click', closeAnnouncementModal);

        // Contact announcer
        const contactBtn = document.getElementById('contactAnnouncerBtn');
        if (contactBtn) {
            contactBtn.addEventListener('click', handleContactAnnouncer);
        }

        // Profile dropdown
        setupProfileDropdown();

        // Notification functionality - FIXED
        setupNotificationHandlers();

        // Search functionality
        const globalSearch = document.getElementById('globalSearch');
        const searchBtn = document.getElementById('searchBtn');

        if (globalSearch) {
            globalSearch.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    performSearch();
                }
            });
        }

        if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
        }
    }

    function setupNotificationHandlers() {
        const notificationIcon = document.getElementById('notificationIcon');
        const notificationPanel = document.getElementById('notificationPanel');

        console.log('Setting up notification handlers...', { notificationIcon, notificationPanel });

        if (notificationIcon && notificationPanel) {
            notificationIcon.addEventListener('click', function(e) {
                e.stopPropagation();
                console.log('Notification icon clicked');
                toggleNotificationPanel();
            });

            // Close notification panel when clicking outside
            document.addEventListener('click', function(event) {
                if (!notificationIcon.contains(event.target) && 
                    !notificationPanel.contains(event.target)) {
                    notificationPanel.style.display = 'none';
                }
            });

            console.log('✅ Notification handlers set up successfully');
        } else {
            console.error('❌ Notification elements not found:', { notificationIcon, notificationPanel });
        }
    }

    function toggleNotificationPanel() {
        const notificationPanel = document.getElementById('notificationPanel');
        const userProfileDropdown = document.getElementById('userProfileDropdown');
        
        if (!notificationPanel) {
            console.error('Notification panel not found');
            return;
        }

        const isVisible = notificationPanel.style.display === 'block';
        console.log('Toggling notification panel. Currently visible:', isVisible);

        // Close profile dropdown if open
        if (userProfileDropdown) {
            userProfileDropdown.style.display = 'none';
        }

        notificationPanel.style.display = isVisible ? 'none' : 'block';

        // Load notifications when opening panel
        if (!isVisible && typeof window.notificationManager !== 'undefined') {
            console.log('Loading notifications...');
            window.notificationManager.loadNotifications();
        } else if (!isVisible) {
            console.log('Loading sample notifications...');
            loadSampleNotifications();
        }
    }

    function loadSampleNotifications() {
        const notificationList = document.getElementById('notificationList');
        if (!notificationList) return;

        const sampleNotifications = [
            {
                id: 1,
                title: 'New Announcement Posted',
                message: 'Class suspension announced for tomorrow',
                created_at: new Date(Date.now() - 1 * 60 * 60 * 1000),
                is_read: false,
                icon: '📢'
            },
            {
                id: 2,
                title: 'Vouch Received',
                message: 'Someone gave you a vouch',
                created_at: new Date(Date.now() - 3 * 60 * 60 * 1000),
                is_read: false,
                icon: '⭐'
            },
            {
                id: 3,
                title: 'New Event',
                message: 'Campus orientation scheduled for next week',
                created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                is_read: true,
                icon: '📅'
            }
        ];

        notificationList.innerHTML = sampleNotifications.map(notification => `
            <div class="notification-item ${notification.is_read ? '' : 'unread'}">
                <div class="notification-icon">${notification.icon}</div>
                <div class="notification-content">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-meta">
                        <span class="notification-time">${formatTimeAgo(notification.created_at)}</span>
                    </div>
                </div>
            </div>
        `).join('');

        // Update notification count
        const unreadCount = sampleNotifications.filter(n => !n.is_read).length;
        const notificationCount = document.getElementById('notificationCount');
        if (notificationCount) {
            notificationCount.textContent = `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`;
        }

        const notificationBadge = document.getElementById('notificationBadge');
        if (notificationBadge) {
            if (unreadCount > 0) {
                notificationBadge.textContent = unreadCount;
                notificationBadge.style.display = 'flex';
            } else {
                notificationBadge.style.display = 'none';
            }
        }
    }

    function checkUserPermissions() {
        /*
        Backend API Endpoint: GET /api/user/vouches
        
        PHP Example:
        $sql = "SELECT COUNT(*) as vouch_count 
                FROM vouches 
                WHERE receiver_id = ? AND status = 'active'";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$_SESSION['user_id']]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'vouch_count' => $result['vouch_count']
        ]);
        */
        
        fetch('/api/user/vouches', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + getAuthToken(),
                'X-CSRF-Token': getCsrfToken()
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                userVouches = data.vouch_count || 0;
                updateCreateButtonState();
            }
        })
        .catch(error => {
            console.error('Error loading user vouches:', error);
            // Demo: Set random vouch count
            userVouches = Math.floor(Math.random() * 30) + 10;
            updateCreateButtonState();
        });
    }

    function updateCreateButtonState() {
        const createBtn = document.getElementById('createAnnouncementBtn');
        
        if (createBtn) {
            if (userVouches < 20) {
                createBtn.disabled = true;
                createBtn.title = `Need ${20 - userVouches} more vouches to create announcements`;
                createBtn.innerHTML = `🔒 Need ${20 - userVouches} More Vouches`;
                createBtn.style.opacity = '0.6';
                createBtn.style.cursor = 'not-allowed';
            } else {
                createBtn.disabled = false;
                createBtn.title = 'Create a new announcement';
                createBtn.innerHTML = '+ Create Announcement';
                createBtn.style.opacity = '1';
                createBtn.style.cursor = 'pointer';
            }
        }
    }

    function handleCreateAnnouncement() {
        if (userVouches < 20) {
            showPermissionNotice();
            return;
        }

        // Open create post modal with announcement type
        if (typeof window.openCreatePostModal === 'function') {
            window.openCreatePostModal('announcement');
        } else {
            alert('Please navigate to the dashboard to create announcements');
            window.location.href = 'dashboard.html?create=announcement';
        }
    }

    function showPermissionNotice() {
        const container = document.getElementById('announcementsContainer');
        const progressPercent = Math.min((userVouches / 20) * 100, 100);
        
        container.innerHTML = `
            <div class="announcement-permission-notice">
                <h3>🔒 Create Announcements</h3>
                <p>To create announcements and share important updates with the community, you need at least <strong>20 vouches</strong>.</p>
                
                <div class="announcement-permission-progress">
                    <div class="announcement-permission-progress-bar" style="width: ${progressPercent}%">
                        ${userVouches} / 20 Vouches
                    </div>
                </div>
                
                <p style="margin-bottom: 0;">
                    <strong>How to get vouches:</strong><br>
                    • Complete transactions successfully<br>
                    • Provide excellent services<br>
                    • Be a trusted community member<br>
                    • Help other students with their needs
                </p>
            </div>
        `;
        
        setTimeout(() => {
            loadAnnouncements();
        }, 5000);
    }

    function loadAnnouncements(page = 1) {
        console.log('Loading announcements...');
        
        /*
        Backend API Endpoint: GET /api/announcements
        
        PHP Example:
        $category = $_GET['category'] ?? 'all';
        $page = (int)($_GET['page'] ?? 1);
        $limit = 20;
        $offset = ($page - 1) * $limit;
        
        $sql = "SELECT a.*, 
                       u.username as author_name,
                       u.department as author_department,
                       (SELECT COUNT(*) FROM vouches WHERE receiver_id = u.id) as author_vouches,
                       (SELECT COUNT(*) FROM announcement_views WHERE announcement_id = a.id) as views_count
                FROM announcements a
                JOIN users u ON a.user_id = u.id
                WHERE a.status = 'active'";
        
        if ($category !== 'all') {
            $sql .= " AND a.category = :category";
        }
        
        $sql .= " ORDER BY a.created_at DESC LIMIT :limit OFFSET :offset";
        
        $stmt = $pdo->prepare($sql);
        if ($category !== 'all') {
            $stmt->bindValue(':category', $category, PDO::PARAM_STR);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        
        $announcements = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Get total count for pagination
        $countSql = "SELECT COUNT(*) as total FROM announcements WHERE status = 'active'";
        if ($category !== 'all') {
            $countSql .= " AND category = :category";
        }
        $countStmt = $pdo->prepare($countSql);
        if ($category !== 'all') {
            $countStmt->bindValue(':category', $category, PDO::PARAM_STR);
        }
        $countStmt->execute();
        $totalCount = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];
        
        echo json_encode([
            'success' => true,
            'announcements' => $announcements,
            'total_count' => $totalCount,
            'current_page' => $page,
            'total_pages' => ceil($totalCount / $limit)
        ]);
        */
        
        const queryParams = new URLSearchParams({
            category: currentFilter,
            page: page,
            limit: itemsPerPage
        });
        
        fetch(`/api/announcements?${queryParams}`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + getAuthToken(),
                'X-CSRF-Token': getCsrfToken()
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                currentAnnouncements = data.announcements;
                currentPage = data.current_page;
                filterAndDisplayAnnouncements();
            }
        })
        .catch(error => {
            console.error('Error loading announcements:', error);
            // Fallback to sample data for demo
            loadSampleAnnouncements();
        });
    }

    function loadSampleAnnouncements() {
        // Sample announcements data for demo
        currentAnnouncements = [
            {
                id: 1,
                title: 'CLASS SUSPENSION - August 22, 2025',
                category: 'academic',
                author_name: 'T.I.P. Manila Campus Administration',
                author_department: 'Administration',
                author_vouches: 50,
                created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                description: 'In view of the announcement of the Local Government Unit of Manila, afternoon CLASSES IN ALL LEVELS at T.I.P. Manila shall be suspended today Friday, August 22, 2025, effective 12 noon due to inclement weather brought by moderate to heavy rains. Classes shall be conducted online asynchronously via the Canvas Learning Management System. Onsite office work shall proceed as scheduled. Please be guided accordingly.',
                icon: '🚨',
                views_count: 245
            },
            {
                id: 2,
                title: 'MONDAYS ARE NOW DIGITAL LEARNING DAYS',
                category: 'academic',
                author_name: 'Technological Institute of the Philippines',
                author_department: 'Academic Affairs',
                author_vouches: 45,
                created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Monday classes are now designated as "Digital Learning Days" to be conducted asynchronously online. This allows students to learn remotely at their own pace. While the campus is open, a skeletal workforce on Mondays, students are encouraged to utilize the campus facilities and consult with faculty members from Tuesdays to Saturdays only when classes are conducted face-to-face.',
                icon: '💻',
                views_count: 189
            },
            {
                id: 3,
                title: 'CANVAS ORIENTATION FOR 1ST YEAR & TRANSFEREE STUDENTS',
                category: 'events',
                author_name: 'T.I.P. Student Services',
                author_department: 'Student Affairs',
                author_vouches: 38,
                created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'All first year and transferee students are required to attend the Canvas Learning Management System orientation. Learn how to access your courses, submit assignments, and communicate with your professors. Sessions will be held at the Computer Laboratory.',
                icon: '📚',
                views_count: 156
            },
            {
                id: 4,
                title: 'Implementation of Motorcycle Parking Policy',
                category: 'campus',
                author_name: 'Campus Security Office',
                author_department: 'Security',
                author_vouches: 42,
                created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Dear T.I.P. Manila Community, The Security, Occupational Safety and Health Office (SOSHO) would like to inform you about the new motorcycle parking policy. All motorcycles must be parked in designated areas only. Proper registration and display of parking permits are required.',
                icon: '🏍️',
                views_count: 134
            },
            {
                id: 5,
                title: 'ADVISORY - Class Schedule Adjustments',
                category: 'academic',
                author_name: 'Registrar Office',
                author_department: 'Registrar',
                author_vouches: 35,
                created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Please be informed that some class schedules have been adjusted for the current semester. Students are advised to check their Canvas accounts for the updated schedules. For concerns, please visit the Registrar Office during office hours.',
                icon: '📅',
                views_count: 98
            }
        ];

        filterAndDisplayAnnouncements();
    }

    function filterAndDisplayAnnouncements() {
        if (currentFilter === 'all') {
            filteredAnnouncements = currentAnnouncements;
        } else {
            filteredAnnouncements = currentAnnouncements.filter(a => a.category === currentFilter);
        }

        displayAnnouncements(filteredAnnouncements);
    }

    function displayAnnouncements(announcements) {
        const container = document.getElementById('announcementsContainer');
        const noAnnouncements = document.getElementById('noAnnouncements');

        if (announcements.length === 0) {
            container.innerHTML = '';
            noAnnouncements.style.display = 'block';
            return;
        }

        noAnnouncements.style.display = 'none';
        container.innerHTML = announcements.map(announcement => `
            <div class="announcement-card" onclick="openAnnouncementModal(${announcement.id})">
                <div class="announcement-header">
                    <div class="announcement-icon">${announcement.icon}</div>
                    <div class="announcement-content">
                        <span class="announcement-badge">${getCategoryDisplayName(announcement.category)}</span>
                        <h3 class="announcement-title">${escapeHtml(announcement.title)}</h3>
                        <p class="announcement-description">${escapeHtml(announcement.description.substring(0, 200))}...</p>
                        <div class="announcement-meta">
                            <span class="announcement-author">
                                <img src="Images/profile-icon.svg" alt="Author" style="width: 16px; height: 16px;">
                                ${escapeHtml(announcement.author_name)}
                            </span>
                            <span class="announcement-date">
                                <img src="Images/calendar-icon.svg" alt="Date" style="width: 16px; height: 16px;">
                                ${formatTimeAgo(announcement.created_at)}
                            </span>
                            <span class="announcement-tag">
                                ⭐ ${announcement.author_vouches} vouches
                            </span>
                            <span class="announcement-tag">
                                👁️ ${announcement.views_count || 0} views
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function getCategoryDisplayName(category) {
        const categories = {
            'academic': 'Academic',
            'events': 'Events',
            'campus': 'Campus Updates',
            'community': 'Community',
            'other': 'Other'
        };
        return categories[category] || category;
    }

    function openAnnouncementModal(announcementId) {
        /*
        Backend: Track view when modal opens
        POST /api/announcements/{id}/view
        
        PHP Example:
        $announcement_id = (int)$_POST['announcement_id'];
        $user_id = $_SESSION['user_id'];
        
        // Insert or ignore if already viewed
        $sql = "INSERT IGNORE INTO announcement_views (announcement_id, user_id, viewed_at) 
                VALUES (:announcement_id, :user_id, NOW())";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':announcement_id' => $announcement_id,
            ':user_id' => $user_id
        ]);
        
        // Update view count in announcements table
        $updateSql = "UPDATE announcements 
                      SET views_count = (SELECT COUNT(*) FROM announcement_views WHERE announcement_id = :id)
                      WHERE id = :id";
        $updateStmt = $pdo->prepare($updateSql);
        $updateStmt->execute([':id' => $announcement_id]);
        */
        
        fetch(`/api/announcements/${announcementId}/view`, {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + getAuthToken(),
                'X-CSRF-Token': getCsrfToken(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ announcement_id: announcementId })
        })
        .catch(error => console.error('Error tracking view:', error));

        const announcement = currentAnnouncements.find(a => a.id === announcementId);
        if (!announcement) return;

        document.getElementById('announcementModalTitle').textContent = announcement.title;
        document.getElementById('announcementModalCategory').textContent = getCategoryDisplayName(announcement.category);
        document.getElementById('announcementModalAuthor').textContent = announcement.author_name;
        document.getElementById('announcementModalDepartment').textContent = announcement.author_department;
        document.getElementById('announcementModalDate').textContent = formatTimeAgo(announcement.created_at);
        document.getElementById('announcementModalCategoryFull').textContent = getCategoryDisplayName(announcement.category);
        document.getElementById('announcementModalDescription').innerHTML = escapeHtml(announcement.description).replace(/\n/g, '<br>');

        const modal = document.getElementById('announcementModal');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    function closeAnnouncementModal() {
        const modal = document.getElementById('announcementModal');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    function handleContactAnnouncer() {
        /*
        Backend: Send contact request
        POST /api/announcements/{id}/contact
        
        Creates a notification for the announcer
        */
        alert('Contact feature would allow you to message the announcer directly.');
    }

    function setupProfileDropdown() {
        const userProfile = document.getElementById('userProfile');
        const dropdown = document.getElementById('userProfileDropdown');

        if (userProfile && dropdown) {
            userProfile.addEventListener('click', function(e) {
                e.stopPropagation();
                const isVisible = dropdown.style.display === 'block';
                dropdown.style.display = isVisible ? 'none' : 'block';
                
                // Close notification panel if open
                const notificationPanel = document.getElementById('notificationPanel');
                if (notificationPanel) {
                    notificationPanel.style.display = 'none';
                }
            });

            document.addEventListener('click', function(event) {
                if (!userProfile.contains(event.target) && !dropdown.contains(event.target)) {
                    dropdown.style.display = 'none';
                }
            });

            document.querySelectorAll('.menu-item').forEach(item => {
                item.addEventListener('click', function(e) {
                    e.preventDefault();
                    const action = this.dataset.action;
                    handleProfileAction(action);
                });
            });
        }
    }

    function loadUserProfile() {
        const username = sessionStorage.getItem('username') || 'user';
        const email = sessionStorage.getItem('email') || 'user@tip.edu.ph';

        const displayUsername = document.getElementById('displayUsername');
        const profileName = document.getElementById('profileName');
        const profileEmail = document.getElementById('profileEmail');

        if (displayUsername) displayUsername.textContent = '@' + username;
        if (profileName) profileName.textContent = capitalizeWords(username.replace(/[._]/g, ' '));
        if (profileEmail) profileEmail.textContent = email;
    }

    function handleProfileAction(action) {
        switch (action) {
            case 'edit-profile':
                window.location.href = 'edit-profile.html';
                break;
            case 'settings':
                console.log('Opening settings...');
                break;
            case 'help':
                window.location.href = 'help-support.html';
                break;
            case 'logout':
                if (confirm('Are you sure you want to logout?')) {
                    sessionStorage.clear();
                    localStorage.clear();
                    window.location.href = 'index.html';
                }
                break;
        }

        const dropdown = document.getElementById('userProfileDropdown');
        if (dropdown) dropdown.style.display = 'none';
    }

    function performSearch() {
        const query = document.getElementById('globalSearch').value.trim();
        if (query.length < 2) {
            alert('Please enter at least 2 characters to search');
            return;
        }
        window.location.href = `search-results.html?q=${encodeURIComponent(query)}`;
    }

    function formatTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

        return date.toLocaleDateString();
    }

    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    function capitalizeWords(str) {
        return str.split(' ').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
    }

    function getAuthToken() {
        return sessionStorage.getItem('auth_token') || localStorage.getItem('auth_token') || '';
    }

    function getCsrfToken() {
        return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    }

    // Export function to global scope
    window.openAnnouncementModal = openAnnouncementModal;

    console.log('Announcements page loaded successfully with backend integration');
});
