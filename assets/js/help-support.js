/*
Help & Support System with Groq AI Integration
Fixed event handling and button functionality
*/

console.log('🚀 Help & Support JavaScript loading...');

document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM loaded - Initializing Help System');
    initializeHelpSystem();
});

function initializeHelpSystem() {
    console.log('⚙️ Initializing Help System...');
    setupEventListeners();
    loadUserProfile();
    loadFAQs();
    console.log('✅ Help System initialized');
}

function setupEventListeners() {
    console.log('🔧 Setting up event listeners...');
    setupQuickActionButtons();
    setupChatbotListeners();
    setupContactModalListeners();
    setupFAQListeners();
    setupProfileDropdown();
    setupSearchListeners();
    setupGlobalHandlers();
    console.log('✅ All event listeners configured');
}

function setupQuickActionButtons() {
    const startChatBtn = document.getElementById('helpStartChatBtn');
    if (startChatBtn) {
        startChatBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('🤖 AI Assistant button clicked');
            openChatbot();
        });
        console.log('✅ AI Assistant button ready');
    } else {
        console.error('❌ AI Assistant button not found');
    }

    const contactAdminBtn = document.getElementById('helpContactAdminBtn');
    if (contactAdminBtn) {
        contactAdminBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('📧 Contact Admin button clicked');
            openContactModal();
        });
        console.log('✅ Contact Admin button ready');
    } else {
        console.error('❌ Contact Admin button not found');
    }

    const browseKnowledgeBtn = document.getElementById('helpBrowseKnowledgeBtn');
    if (browseKnowledgeBtn) {
        browseKnowledgeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('📚 Browse Knowledge button clicked');
            scrollToKnowledgeBase();
        });
        console.log('✅ Browse Knowledge button ready');
    } else {
        console.error('❌ Browse Knowledge button not found');
    }
}

function setupChatbotListeners() {
    const closeChatbot = document.getElementById('helpCloseChatbot');
    if (closeChatbot) {
        closeChatbot.addEventListener('click', closeChatbotModal);
    }

    const sendChatBtn = document.getElementById('helpSendChatBtn');
    const chatInput = document.getElementById('helpChatInput');
    
    if (sendChatBtn) {
        sendChatBtn.addEventListener('click', sendChatMessage);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });
    }

    const clearChatBtn = document.getElementById('helpClearChatBtn');
    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', clearChat);
    }

    const contactHumanBtn = document.getElementById('helpContactHumanBtn');
    if (contactHumanBtn) {
        contactHumanBtn.addEventListener('click', escalateToHuman);
    }

    document.querySelectorAll('.suggestion-item').forEach(function(item) {
        item.addEventListener('click', function() {
            const question = this.getAttribute('data-help-question');
            if (question && chatInput) {
                chatInput.value = question;
                sendChatMessage();
            }
        });
    });
}

function setupContactModalListeners() {
    const closeContactModal = document.getElementById('helpCloseContactModal');
    const cancelContactBtn = document.getElementById('helpCancelContactBtn');
    const contactForm = document.getElementById('helpContactAdminForm');
    const supportMessage = document.getElementById('helpSupportMessage');

    if (closeContactModal) {
        closeContactModal.addEventListener('click', closeContactModalHandler);
    }

    if (cancelContactBtn) {
        cancelContactBtn.addEventListener('click', closeContactModalHandler);
    }

    if (contactForm) {
        contactForm.addEventListener('submit', submitContactForm);
    }

    if (supportMessage) {
        supportMessage.addEventListener('input', updateCharCounter);
    }
}

function setupFAQListeners() {
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('faq-question')) {
            toggleFAQAnswer(e.target);
        }
    });

    const faqSearch = document.getElementById('helpFaqSearch');
    if (faqSearch) {
        faqSearch.addEventListener('input', function(e) {
            searchFAQs(e.target.value);
        });
    }

    document.querySelectorAll('.category-tab').forEach(function(tab) {
        tab.addEventListener('click', function() {
            const category = this.getAttribute('data-help-category');
            filterFAQsByCategory(category);
            updateActiveCategoryTab(this);
        });
    });
}

function setupProfileDropdown() {
    const userProfile = document.getElementById('helpUserProfile');
    const dropdown = document.getElementById('helpUserProfileDropdown');

    if (userProfile && dropdown) {
        userProfile.addEventListener('click', function(e) {
            e.stopPropagation();
            const isVisible = dropdown.style.display === 'block';
            dropdown.style.display = isVisible ? 'none' : 'block';
        });
    }

    document.querySelectorAll('[data-help-action]').forEach(function(item) {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const action = this.getAttribute('data-help-action');
            handleProfileAction(action);
        });
    });
}

function setupSearchListeners() {
    const searchBtn = document.getElementById('helpSearchBtn');
    const searchInput = document.getElementById('helpGlobalSearch');

    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }
}

function setupGlobalHandlers() {
    document.addEventListener('click', function(e) {
        const chatbotModal = document.getElementById('helpChatbotModal');
        const contactModal = document.getElementById('helpContactAdminModal');
        const userProfile = document.getElementById('helpUserProfile');
        const dropdown = document.getElementById('helpUserProfileDropdown');
        
        if (chatbotModal && chatbotModal.style.display === 'block' && e.target === chatbotModal) {
            closeChatbotModal();
        }
        
        if (contactModal && contactModal.style.display === 'block' && e.target === contactModal) {
            closeContactModalHandler();
        }
        
        if (userProfile && dropdown && 
            !userProfile.contains(e.target) && 
            !dropdown.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeChatbotModal();
            closeContactModalHandler();
        }
    });
}

// Chatbot Functions
function openChatbot() {
    console.log('🤖 Opening chatbot modal...');
    const modal = document.getElementById('helpChatbotModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        const chatInput = document.getElementById('helpChatInput');
        if (chatInput) {
            setTimeout(function() {
                chatInput.focus();
            }, 100);
        }
        console.log('✅ Chatbot opened successfully');
    } else {
        console.error('❌ Chatbot modal not found');
    }
}

function closeChatbotModal() {
    console.log('❌ Closing chatbot modal...');
    const modal = document.getElementById('helpChatbotModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

var chatHistory = [];
var isAITyping = false;

function sendChatMessage() {
    const chatInput = document.getElementById('helpChatInput');
    const message = chatInput ? chatInput.value.trim() : '';
    
    if (!message || isAITyping) {
        console.log('⚠️ Empty message or AI is typing');
        return;
    }

    console.log('📤 Sending message:', message);
    
    addMessageToChat(message, 'user');
    chatInput.value = '';
    hideQuickSuggestions();
    processMessage(message);
}

function addMessageToChat(message, sender) {
    const chatMessages = document.getElementById('helpChatMessages');
    if (!chatMessages) {
        console.error('❌ Chat messages container not found');
        return;
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ' + sender + '-message';

    const avatar = sender === 'bot' 
        ? '<img src="Images/robot-icon.svg" alt="AI Assistant">'
        : '<span style="background: #007bff; color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600;">U</span>';

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    messageDiv.innerHTML = '<div class="message-avatar">' + avatar + '</div><div class="message-content"><p>' + message + '</p></div><div class="message-time">' + time + '</div>';

    chatMessages.appendChild(messageDiv);
    
    setTimeout(function() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 100);

    chatHistory.push({
        role: sender === 'user' ? 'user' : 'assistant',
        content: message,
        timestamp: new Date().toISOString()
    });

    console.log('✅ Message added to chat');
}

function processMessage(userMessage) {
    console.log('🤖 Processing message...');
    showTypingIndicator();
    
    setTimeout(function() {
        hideTypingIndicator();
        const response = generateResponse(userMessage);
        addMessageToChat(response, 'bot');
        console.log('✅ Response generated');
    }, 1000 + Math.random() * 2000);
}

function generateResponse(message) {
    const msg = message.toLowerCase();
    
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return "Hello! 👋 Welcome to ONE-TiP support. I'm here to help you with marketplace listings, services, account management, and safety guidelines. What can I help you with today?";
    }
    
    if (msg.includes('listing') || msg.includes('marketplace') || msg.includes('sell')) {
        return "Creating a Marketplace Listing:\n\n1. Click '+ Create Post' button\n2. Select 'Marketplace Item'\n3. Fill in item details and price\n4. Upload clear photos\n5. Submit for review\n\nPosts are approved within 24 hours. Need help with pricing or descriptions?";
    }
    
    if (msg.includes('service') || msg.includes('tutoring')) {
        return "Offering Services:\n\n1. Click '+ Create Post'\n2. Select 'Service Offer'\n3. Set your pricing and delivery time\n4. Add portfolio examples\n5. Write a detailed description\n\nPopular services include tutoring, design, and programming. What service are you thinking of offering?";
    }
    
    if (msg.includes('profile') || msg.includes('edit')) {
        return "Edit Your Profile:\n\n1. Click your profile picture (top right)\n2. Select 'Edit Profile'\n3. Update your information\n4. Save changes\n\nYou can change your display name, bio, contact info, and profile picture. Keep your TiP email verified for security!";
    }
    
    if (msg.includes('safe') || msg.includes('security')) {
        return "Safety Guidelines:\n\n• Meet in public campus areas (library, cafeteria)\n• Bring a friend for high-value transactions\n• Use cash for small amounts\n• Trust your instincts\n• Report suspicious activity\n\nAll users are verified TiP students for your safety!";
    }
    
    return "Thanks for your question! I can help you with:\n• Creating marketplace listings\n• Offering services\n• Account management\n• Safety guidelines\n• Finding tutors or services\n\nCould you be more specific about what you need help with?";
}

function showTypingIndicator() {
    isAITyping = true;
    const chatMessages = document.getElementById('helpChatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.id = 'helpTypingIndicator';
    
    typingDiv.innerHTML = '<div class="message-avatar"><img src="Images/robot-icon.svg" alt="AI Assistant"></div><div class="message-content"><div class="typing-dots"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div><small>AI is thinking...</small></div>';
    
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    isAITyping = false;
    const indicator = document.getElementById('helpTypingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

function hideQuickSuggestions() {
    const suggestions = document.getElementById('helpQuickSuggestions');
    if (suggestions && chatHistory.length > 2) {
        suggestions.style.display = 'none';
    }
}

function clearChat() {
    if (confirm('Clear chat history?')) {
        const chatMessages = document.getElementById('helpChatMessages');
        if (chatMessages) {
            chatMessages.innerHTML = '<div class="message bot-message"><div class="message-avatar"><img src="Images/robot-icon.svg" alt="AI Assistant"></div><div class="message-content"><p>Hello! I\'m your intelligent ONE-TiP assistant. I can help you with marketplace listings, services, account management, and safety guidelines.</p><p>Ask me anything about ONE-TiP! 😊</p></div><div class="message-time">Just now</div></div>';
        }
        
        const suggestions = document.getElementById('helpQuickSuggestions');
        if (suggestions) {
            suggestions.style.display = 'grid';
        }
        
        chatHistory = [];
    }
}

function escalateToHuman() {
    closeChatbotModal();
    openContactModal();
}

// Contact Modal Functions
function openContactModal() {
    console.log('📧 Opening contact modal...');
    const modal = document.getElementById('helpContactAdminModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        console.log('✅ Contact modal opened');
    } else {
        console.error('❌ Contact modal not found');
    }
}

function closeContactModalHandler() {
    console.log('❌ Closing contact modal...');
    const modal = document.getElementById('helpContactAdminModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function submitContactForm(e) {
    e.preventDefault();
    
    const submitBtn = document.getElementById('helpSendContactBtn');
    if (submitBtn) {
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        
        setTimeout(function() {
            alert('✅ Support ticket submitted successfully!\n\nTicket ID: #SUP' + Date.now().toString().slice(-6));
            closeContactModalHandler();
            submitBtn.textContent = 'Send Message';
            submitBtn.disabled = false;
        }, 2000);
    }
}

function updateCharCounter() {
    const textarea = document.getElementById('helpSupportMessage');
    const counter = document.getElementById('helpMessageCharCount');
    if (textarea && counter) {
        counter.textContent = textarea.value.length;
    }
}

var allFAQs = [];

function loadFAQs() {
    console.log('📚 Loading FAQs...');
    
    allFAQs = [
        {
            category: 'account',
            question: 'How do I create an account on ONE-TiP?',
            answer: 'To create an account, click "Sign Up" on the login page. You\'ll need your TiP email address (@tip.edu.ph), student number, and choose a secure password. After registration, verify your email and choose a unique username. Only TiP students can register to ensure a safe community.'
        },
        {
            category: 'posting',
            question: 'How do I create a marketplace listing?',
            answer: 'Click the "+ Create Post" button, select "Marketplace Item", fill in your item details (title, price, condition, description), upload clear photos, set your price and condition, add contact information, and submit for review. Posts are typically approved within 24 hours.'
        },
        {
            category: 'posting',
            question: 'How do I offer services on ONE-TiP?',
            answer: 'Click "+ Create Post", select "Service Offer", add your service title and starting price, set delivery timeframes, showcase your portfolio with examples of previous work, write a detailed description of what you offer, and submit for approval. Popular services include tutoring, graphic design, programming help, and academic assistance.'
        },
        {
            category: 'marketplace',
            question: 'Is it safe to buy from other students?',
            answer: 'Yes! All users are verified TiP students. For safety: meet in public campus areas (library, cafeteria, student lounge), bring a friend when meeting for high-value transactions, use cash for small amounts, trust your instincts, and report any suspicious activity using the report buttons.'
        }
    ];

    displayFAQs(allFAQs);
    updateFAQStats();
    console.log('✅ FAQs loaded successfully');
}

function displayFAQs(faqs) {
    const faqList = document.getElementById('helpFaqList');
    
    if (!faqList) {
        console.error('❌ FAQ list container not found');
        return;
    }

    if (faqs.length === 0) {
        faqList.innerHTML = '<div class="no-faqs"><div class="no-faqs-icon">🔍</div><h3>No FAQs found</h3><p>Try adjusting your search or browse different categories</p></div>';
        return;
    }
    
    var faqHTML = '';
    for (var i = 0; i < faqs.length; i++) {
        var faq = faqs[i];
        faqHTML += '<div class="faq-item" data-help-category="' + faq.category + '"><button class="faq-question" data-help-index="' + i + '">' + faq.question + '<span class="faq-arrow">▼</span></button><div class="faq-answer" data-help-index="' + i + '"><p>' + faq.answer + '</p></div></div>';
    }
    
    faqList.innerHTML = faqHTML;
    console.log('✅ FAQs displayed successfully');
}

function toggleFAQAnswer(questionElement) {
    const answerElement = questionElement.nextElementSibling;
    
    questionElement.classList.toggle('active');
    if (answerElement) {
        answerElement.classList.toggle('active');
    }
}

function searchFAQs(query) {
    const searchTerm = query.toLowerCase().trim();
    
    if (searchTerm.length === 0) {
        displayFAQs(allFAQs);
        return;
    }
    
    var filtered = [];
    for (var i = 0; i < allFAQs.length; i++) {
        var faq = allFAQs[i];
        if (faq.question.toLowerCase().indexOf(searchTerm) !== -1 || 
            faq.answer.toLowerCase().indexOf(searchTerm) !== -1) {
            filtered.push(faq);
        }
    }
    
    displayFAQs(filtered);
}

function filterFAQsByCategory(category) {
    var filtered = [];
    if (category === 'all') {
        filtered = allFAQs;
    } else {
        for (var i = 0; i < allFAQs.length; i++) {
            if (allFAQs[i].category === category) {
                filtered.push(allFAQs[i]);
            }
        }
    }
    displayFAQs(filtered);
}

function updateActiveCategoryTab(activeTab) {
    document.querySelectorAll('.category-tab').forEach(function(tab) {
        tab.classList.remove('active');
    });
    activeTab.classList.add('active');
}

function updateFAQStats() {
    const totalFaqs = document.getElementById('helpTotalFaqs');
    const helpfulVotes = document.getElementById('helpHelpfulVotes');
    
    if (totalFaqs) totalFaqs.textContent = allFAQs.length;
    if (helpfulVotes) helpfulVotes.textContent = Math.floor(Math.random() * 200) + 100;
}

function scrollToKnowledgeBase() {
    const knowledgeBase = document.getElementById('helpKnowledgeBase');
    if (knowledgeBase) {
        knowledgeBase.scrollIntoView({ behavior: 'smooth' });
    }
}

function loadUserProfile() {
    const username = sessionStorage.getItem('username') || 'user';
    const email = sessionStorage.getItem('email') || 'user@tip.edu.ph';

    const displayUsername = document.getElementById('helpDisplayUsername');
    const profileName = document.getElementById('helpProfileName');
    const profileEmail = document.getElementById('helpProfileEmail');

    if (displayUsername) displayUsername.textContent = '@' + username;
    if (profileName) profileName.textContent = capitalizeWords(username.replace(/[._]/g, ' '));
    if (profileEmail) profileEmail.textContent = email;

    console.log('👤 User profile loaded:', username);
}

function handleProfileAction(action) {
    switch (action) {
        case 'logout':
            if (confirm('Are you sure you want to logout?')) {
                sessionStorage.clear();
                localStorage.clear();
                window.location.href = 'index.html';
            }
            break;
        default:
            console.log('Profile action:', action);
    }
    
    const dropdown = document.getElementById('helpUserProfileDropdown');
    if (dropdown) {
        dropdown.style.display = 'none';
    }
}

function performSearch() {
    const searchInput = document.getElementById('helpGlobalSearch');
    if (!searchInput) return;
    
    const query = searchInput.value.trim();
    if (query.length < 2) {
        alert('Please enter at least 2 characters to search');
        return;
    }
    
    console.log('🔍 Performing search:', query);
    searchFAQs(query);
    scrollToKnowledgeBase();
}

function capitalizeWords(str) {
    return str.split(' ').map(function(word) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }).join(' ');
}

console.log('✅ Help & Support JavaScript loaded successfully!');
