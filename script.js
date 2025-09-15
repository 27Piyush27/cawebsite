document.addEventListener('DOMContentLoaded', () => {
    // --- App State & Constants ---
    const STORAGE_KEYS = { USERS: 'gmr_users_v5', CURRENT: 'gmr_current_v5', SERVICES: 'gmr_services_v5', REQUESTS: 'gmr_requests_v5', DOCS: 'gmr_docs_v5' };
    const DEFAULT_SERVICES = [
        { 
            id:'accounting', icon:'fas fa-calculator', title:'Accounting & Bookkeeping', 
            desc:'Precision bookkeeping, financial statement preparation, and system design compliant with IAS, USGAAP, or IND AS to ensure your finances are always in order.',
            features: [
                { icon: 'fa-solid fa-file-invoice-dollar', title: 'Automated Bookkeeping', text: 'AI-powered data entry and categorization for error-free books.' },
                { icon: 'fa-solid fa-chart-pie', title: 'Financial Reporting', text: 'Generate insightful monthly P&L, Balance Sheets, and Cash Flow statements.' },
                { icon: 'fa-solid fa-cogs', title: 'System Implementation', text: 'We help you set up and manage accounting software like Tally, QuickBooks, etc.' },
                { icon: 'fa-solid fa-tasks', title: 'Compliance Management', text: 'Ensuring your books are compliant with all relevant accounting standards.' }
            ],
            timeline: [
                { title: 'Onboarding & Data Sync', text: 'Securely connect your bank accounts and upload initial documents.' },
                { title: 'Monthly Processing', text: 'Our AI and human experts categorize transactions and reconcile accounts monthly.' },
                { title: 'Review & Reporting', text: 'Receive clear, concise financial reports and insights at month-end.' },
                { title: 'Year-End Finalization', text: 'We prepare and finalize your books for annual auditing and tax filing.' }
            ],
            faqs: [
                { q: 'What software do you work with?', a: 'We are proficient in a wide range of accounting software including Tally, QuickBooks, Zoho Books, and more. We can adapt to your existing system or recommend one.' },
                { q: 'How do I share my documents?', a: 'Once you request the service, you can securely upload all documents like invoices and bank statements through your private client dashboard.' },
            ]
        },
        { 
            id:'auditing', icon:'fas fa-file-invoice', title:'Auditing & Assurance', 
            desc:'Comprehensive statutory, internal, and tax audits to ensure financial accuracy, identify risks, and improve corporate governance.',
            features: [
                { icon: 'fa-solid fa-stamp', title: 'Statutory Audits', text: 'Ensuring your financial statements comply with statutory requirements.' },
                { icon: 'fa-solid fa-magnifying-glass-chart', title: 'Internal Audits', text: 'Evaluating and improving the effectiveness of risk management and control processes.'},
                { icon: 'fa-solid fa-receipt', title: 'Tax Audits', text: 'Verifying and ensuring compliance with all Income Tax regulations.' },
                { icon: 'fa-solid fa-shield-halved', title: 'Risk Advisory', text: 'Identifying potential financial and operational risks to your business.' }
            ],
            timeline: [
                 { title: 'Planning & Scoping', text: 'Understanding your business environment and defining the audit scope.' },
                 { title: 'Fieldwork & Testing', text: 'Conducting tests of controls and substantive procedures on-site or remotely.' },
                 { title: 'Reporting & Insights', text: 'Presenting the audit findings, key observations, and actionable recommendations.' },
                 { title: 'Follow-up', text: 'Assisting with the implementation of recommendations for process improvement.' }
            ],
            faqs: [
                { q: 'Is a statutory audit mandatory for my company?', a: 'A statutory audit is mandatory for all companies registered under the Companies Act, regardless of turnover or profitability.' },
            ]
        },
        { 
            id:'tax-advisory', icon:'fas fa-percent', title:'Tax Advisory & Compliance', 
            desc:'Strategic advice on direct (Income Tax) and indirect (GST) taxation to optimize your financial position and ensure full compliance.',
            features:[], timeline:[], faqs:[]
        },
        { 
            id:'company-law', icon:'fas fa-gavel', title:'Company Law & Secretarial', 
            desc:'Expert assistance with company incorporation (Pvt Ltd, LLP), ROC filings, and maintenance of statutory records.',
            features:[], timeline:[], faqs:[]
        },
        { 
            id:'payroll', icon:'fas fa-users', title:'Payroll Management', 
            desc:'End-to-end payroll processing, including salary structuring, TDS compliance, and statutory filings (PF, ESI).',
            features:[], timeline:[], faqs:[]
        },
        { 
            id:'finance', icon:'fas fa-chart-line', title:'Finance & Project Advisory', 
            desc:'Reliable consulting for project financing, business valuations, due diligence, and financial modeling for strategic decisions.',
            features:[], timeline:[], faqs:[]
        }
    ];

    // --- Utilities ---
    const byId = id => document.getElementById(id);
    const qa = sel => Array.from(document.querySelectorAll(sel));
    const load = (key, fallback = []) => { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; };
    const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch(e) { console.error("Failed to save to localStorage", e); return false; } };
    const escapeHTML = s => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);

    // --- Initial Data Setup ---
    if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) save(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) save(STORAGE_KEYS.USERS, [
        { id:'u_client_demo', name:'Demo Client', email:'client@demo.com', password:'password', role:'CLIENT' },
        { id:'u_ca_demo', name:'Demo CA', email:'ca@demo.com', password:'password', role:'CA' }
    ]);

    // --- Page-Specific Logic ---
    function initPage() {
        initTheme();
        updateUserUI();
        initChat();

        const path = window.location.pathname.split('/').pop();
        if (path === 'index.html' || path === '') {
            renderServicesList('servicesPreviewList', 3);
        } else if (path === 'services.html') {
            renderServicesList('servicesList', 0);
        } else if (path === 'service-detail.html') {
            renderServiceDetail();
        } else if (path === 'dashboard.html') {
            renderDashboard();
        }
    }
    
    // --- UI Rendering ---
    function renderServicesList(containerId, limit = 0) {
        const listEl = byId(containerId);
        if (!listEl) return;
        let services = load(STORAGE_KEYS.SERVICES);
        if (limit > 0) services = services.slice(0, limit);
        listEl.innerHTML = services.map(s => `
            <div class="col-lg-4 mb-4">
                <div class="card feature-card text-center h-100 p-3">
                    <div class="card-body d-flex flex-column">
                        <div class="feature-icon mb-3"><i class="${s.icon} fa-2x"></i></div>
                        <h4 class="card-title">${escapeHTML(s.title)}</h4>
                        <p class="card-text text-muted">${escapeHTML(s.desc.split('.')[0] + '.')}</p>
                        <a href="service-detail.html?id=${s.id}" class="btn btn-outline-primary mt-auto">Learn More</a>
                    </div>
                </div>
            </div>`).join('');
    }

    function renderServiceDetail() {
        const contentEl = byId('service-detail-content');
        const serviceId = new URLSearchParams(window.location.search).get('id');
        const service = load(STORAGE_KEYS.SERVICES, []).find(s => s.id === serviceId);

        if (!service) {
            contentEl.innerHTML = '<div class="alert alert-danger">Service not found. Please return to the <a href="services.html" class="alert-link">services page</a>.</div>';
            return;
        }

        document.title = `${service.title} | GMR & Associates`;

        contentEl.innerHTML = `
            <div class="row g-5 animate-in">
                <div class="col-lg-8">
                    <a href="services.html" class="text-muted text-decoration-none mb-3 d-inline-block"><i class="fas fa-arrow-left me-2"></i>Back to Services</a>
                    <h1 class="display-5">${escapeHTML(service.title)}</h1>
                    <p class="lead text-muted">${escapeHTML(service.desc)}</p>
                    
                    ${service.features && service.features.length > 0 ? `
                    <div class="card mt-4">
                        <div class="card-body p-4">
                            <h3 class="mb-4"><i class="fas fa-star text-primary me-2"></i>Key Features</h3>
                            <div class="row">
                            ${service.features.map(f => `
                                <div class="col-md-6 mb-3">
                                    <div class="d-flex">
                                        <i class="${f.icon} fa-lg text-primary mt-1 me-3"></i>
                                        <div>
                                            <strong>${escapeHTML(f.title)}</strong>
                                            <p class="text-muted small">${escapeHTML(f.text)}</p>
                                        </div>
                                    </div>
                                </div>`).join('')}
                            </div>
                        </div>
                    </div>` : ''}

                    ${service.timeline && service.timeline.length > 0 ? `
                    <div class="card mt-4">
                        <div class="card-body p-4">
                            <h3 class="mb-4"><i class="fas fa-tasks text-primary me-2"></i>Our Process</h3>
                            <ul class="list-unstyled">
                            ${service.timeline.map((step, index) => `
                                <li class="d-flex mb-3">
                                    <span class="badge bg-primary rounded-pill me-3" style="height: 24px; width: 24px; display: inline-flex; align-items: center; justify-content: center;">${index + 1}</span>
                                    <div>
                                        <strong>${escapeHTML(step.title)}</strong>
                                        <p class="text-muted small mb-0">${escapeHTML(step.text)}</p>
                                    </div>
                                </li>`).join('')}
                            </ul>
                        </div>
                    </div>` : ''}
                </div>
                <div class="col-lg-4">
                    <div class="card position-sticky" style="top: 120px;">
                        <div class="card-body p-4 text-center">
                            <i class="${service.icon} fa-3x text-primary mb-3"></i>
                            <h4>Request This Service</h4>
                            <p class="text-muted">Get started today by logging into your client portal.</p>
                             <button class="btn btn-primary w-100 js-request" data-id="${service.id}">Request Service</button>
                        </div>
                        ${service.faqs && service.faqs.length > 0 ? `
                        <div class="card-footer p-0">
                             <div class="accordion accordion-flush" id="faqAccordion">
                                ${service.faqs.map((faq, index) => `
                                <div class="accordion-item">
                                    <h2 class="accordion-header" id="flush-heading${index}">
                                    <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#flush-collapse${index}">
                                        ${escapeHTML(faq.q)}
                                    </button>
                                    </h2>
                                    <div id="flush-collapse${index}" class="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                                    <div class="accordion-body text-muted small">${escapeHTML(faq.a)}</div>
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        </div>` : ''}
                    </div>
                </div>
            </div>
        `;
    }
    
    function renderDashboard() {
        const user = load(STORAGE_KEYS.CURRENT, null);
        const authInfo = byId('authInfo');
        const contentEl = byId('dashboard-content');
        if(!authInfo || !contentEl) return;

        if(!user) {
            authInfo.innerHTML = `<div class="d-flex justify-content-between align-items-center"><div><h5>Not signed in</h5><p class="mb-0 text-muted">Please login to access your client portal.</p></div><button id="goLogin" class="btn btn-primary">Login</button></div>`;
            contentEl.innerHTML = '';
            return;
        }

        authInfo.innerHTML = `<div class="d-flex justify-content-between align-items-center"><div><h5>Welcome, ${escapeHTML(user.name)}</h5><p class="mb-0 text-muted">Role: ${escapeHTML(user.role)}</p></div><button id="signOutBtn" class="btn btn-outline-secondary">Sign out</button></div>`;
        
        if(user.role === 'CLIENT') {
            renderClientDashboard(user, contentEl);
        } else if (user.role === 'CA') {
            renderCaDashboard(user, contentEl);
        }
    }

    function renderClientDashboard(user, container) {
        const requests = load(STORAGE_KEYS.REQUESTS).filter(r => r.clientId === user.id);
        const allDocs = load(STORAGE_KEYS.DOCS);
        
        container.innerHTML = `
        <div class="row">
            <div class="col-12">
                <div class="card">
                    <div class="card-body p-4">
                        <h3 class="card-title mb-4"><i class="fas fa-file-alt me-2"></i>My Service Requests</h3>
                        <div id="requestsListClient">
                            ${requests.length ? requests.map(r => {
                                const requestDocs = allDocs.filter(d => d.requestId === r.id);
                                return `
                                <div class="card mb-3">
                                    <div class="card-body">
                                        <div class="d-flex justify-content-between align-items-center mb-3">
                                            <h5 class="mb-0">${escapeHTML(r.title)}</h5>
                                            <span class="status-badge status-${r.status.toLowerCase()}">${r.status}</span>
                                        </div>
                                        <div class="request-card-docs">
                                            <h6 class="text-muted small">DOCUMENTS</h6>
                                            <div class="file-list mb-3">
                                                ${requestDocs.length ? requestDocs.map(d => `<div class="file-item"><span><i class="fas fa-file me-2 text-muted"></i>${escapeHTML(d.name)}</span></div>`).join('') : '<p class="text-muted small fst-italic">No documents uploaded.</p>'}
                                            </div>
                                            <div class="input-group">
                                                <input type="file" class="form-control file-input-request" data-request-id="${r.id}" multiple>
                                                <button class="btn btn-outline-secondary" data-action="upload" data-request-id="${r.id}"><i class="fas fa-upload me-2"></i>Upload</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                `}).join('') : '<div class="alert alert-light">No active service requests. Request one from the <a href="services.html" class="alert-link">Services</a> page.</div>'}
                        </div>
                    </div>
                </div>
            </div>`;
    }
    
    function renderCaDashboard(user, container) {
        const requests = load(STORAGE_KEYS.REQUESTS);
        const clients = load(STORAGE_KEYS.USERS).filter(u => u.role === 'CLIENT');
        const allDocs = load(STORAGE_KEYS.DOCS);
        
        container.innerHTML = `
            <div class="row g-4">
                <div class="col-lg-7">
                    <div class="card mb-4 h-100">
                        <div class="card-body p-4">
                            <h3 class="card-title"><i class="fas fa-bolt me-2"></i>AI Task Prioritization</h3>
                            <p class="text-muted">Get a prioritized summary of all open client requests to optimize your workflow.</p>
                            <button id="summarizeBtn" class="btn btn-primary mt-2">Generate Summary</button>
                            <div id="summaryOutput" class="summary-output mt-3">Click the button for an AI-generated task list.</div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                     <div class="card h-100">
                         <div class="card-body p-4">
                            <h3 class="card-title"><i class="fas fa-users me-2"></i>Client Management</h3>
                            <div id="clientListCA" class="list-group list-group-flush mt-3">
                                ${clients.length ? clients.map(c => `
                                    <div class="list-group-item d-flex justify-content-between"><strong>${escapeHTML(c.name)}</strong><span class="text-muted">${escapeHTML(c.email)}</span></div>
                                `).join('') : '<p class="text-muted">No clients have signed up.</p>'}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12">
                    <div class="card">
                        <div class="card-body p-4">
                            <h3 class="card-title"><i class="fas fa-folder-open me-2"></i>All Service Requests</h3>
                            <div id="requestsListCA" class="mt-3">
                                ${requests.length ? requests.map(r => {
                                    const requestDocs = allDocs.filter(d => d.requestId === r.id);
                                    return `
                                    <div class="card mb-3">
                                        <div class="card-body">
                                            <div class="d-flex justify-content-between">
                                                <div><h5 class="mb-1">${escapeHTML(r.title)}</h5><div class="text-muted small">Client: ${escapeHTML(r.clientName)}</div></div>
                                                <span class="status-badge status-${r.status.toLowerCase()}">${r.status}</span>
                                            </div>
                                            <hr>
                                            <div class="file-list mt-2">
                                                 <h6 class="text-muted small">DOCUMENTS</h6>
                                                ${requestDocs.length ? requestDocs.map(d => `<div class="file-item"><span><i class="fas fa-file me-2 text-muted"></i>${escapeHTML(d.name)}</span></div>`).join('') : '<p class="text-muted small fst-italic">No documents provided.</p>'}
                                            </div>
                                            <div class="d-flex gap-2 mt-3 justify-content-end">
                                                <button class="btn btn-sm btn-outline-secondary" data-action="status" data-id="${r.id}" data-status="INPROGRESS">In Progress</button>
                                                <button class="btn btn-sm btn-outline-success" data-action="status" data-id="${r.id}" data-status="DONE">Done</button>
                                            </div>
                                        </div>
                                    </div>
                                `}).join('') : '<div class="alert alert-light">No service requests yet.</div>'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    // --- UI Updaters & Theme ---
    function updateUserUI() {
        const user = load(STORAGE_KEYS.CURRENT, null);
        qa('#loginBtn').forEach(btn => btn.textContent = user ? user.name.split(' ')[0] : 'Login');
        qa('#signupBtn').forEach(btn => btn.textContent = user ? 'Sign Out' : 'Signup');
    }

    function initTheme() {
        const themeToggle = byId('theme-toggle');
        if (localStorage.getItem("theme") === "dark") {
          document.body.classList.add("dark-mode");
          themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
        themeToggle.addEventListener("click", () => {
          document.body.classList.toggle("dark-mode");
          const isDark = document.body.classList.contains("dark-mode");
          localStorage.setItem("theme", isDark ? "dark" : "light");
          themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }
    
    // --- Authentication & Modals ---
    function signOut() {
        localStorage.removeItem(STORAGE_KEYS.CURRENT);
        window.location.href = 'index.html';
    }

    function openAuth(mode) {
        const content = `
            <div class="modal-header">
                <h5 class="modal-title">${mode === 'login' ? 'Login to Your Account' : 'Create an Account'}</h5>
                <button type="button" class="btn-close" data-action="close-modal"></button>
            </div>
            <div class="modal-body">
                <form id="authForm" class="d-grid gap-3">
                    ${mode === 'signup' ? '<input name="name" class="form-control" placeholder="Full Name" required>' : ''}
                    <input name="email" type="email" class="form-control" placeholder="Email Address" required>
                    <input name="password" type="password" class="form-control" placeholder="Password" required>
                    ${mode === 'signup' ? `<select name="role" class="form-select"><option value="CLIENT">I am a Client</option><option value="CA">I am a Chartered Accountant</option></select>` : ''}
                    <button type="submit" class="btn btn-primary w-100">${mode === 'login' ? 'Login' : 'Sign Up'}</button>
                </form>
            </div>`;
        showModalWithContent('authModal', content);
    }

    function showModalWithContent(modalId, content) {
        const modal = byId(modalId);
        modal.querySelector('.modal-content').innerHTML = content;
        modal.classList.add('is-visible');
        modal.classList.remove('d-none');
    }

    function showAppModal(title, message) {
        const content = `
            <div class="modal-header">
                <h5 class="modal-title">${escapeHTML(title)}</h5>
                <button type="button" class="btn-close" data-action="close-modal"></button>
            </div>
            <div class="modal-body">${escapeHTML(message)}</div>
            <div class="modal-footer">
                <button type="button" class="btn btn-primary" data-action="close-modal">OK</button>
            </div>`;
        showModalWithContent('appModal', content);
    }

    // --- Chatbot ---
    function initChat() {
        const chatWindow = byId('chatWindow');
        if (!chatWindow) return;
        qa('#chatToggle, #chatClose').forEach(btn => btn.addEventListener('click', () => chatWindow.classList.toggle('d-none')));
        byId('chatForm').addEventListener('submit', async e => {
            e.preventDefault();
            const input = byId('chatInput');
            const userMessage = input.value.trim(); 
            if (!userMessage) return;
            addChatMessage('user', userMessage);
            input.value = '';
            addChatMessage('bot', '...');
            const botResponse = await callGemini(userMessage);
            const botMessages = qa('.msg.bot');
            botMessages[botMessages.length - 1].querySelector('.bubble').textContent = botResponse;
        });
        if (byId('chatBody') && byId('chatBody').children.length === 0) {
            addChatMessage('bot', "Hello! I'm the GMR AI assistant. How can I help?");
        }
    }

    function addChatMessage(role, text) {
        const body = byId('chatBody');
        const msgEl = document.createElement('div');
        msgEl.className = 'msg ' + role;
        msgEl.innerHTML = `<div class="bubble">${escapeHTML(text)}</div>`;
        body.appendChild(msgEl);
        body.scrollTop = body.scrollHeight;
    }

    // --- Global Event Listeners ---
    document.body.addEventListener('click', e => {
        const user = load(STORAGE_KEYS.CURRENT, null);
        const target = e.target.closest('button');
        if (!target) return;

        if (target.id === 'loginBtn') { user ? window.location.href = 'dashboard.html' : openAuth('login'); }
        if (target.id === 'goLogin') openAuth('login');
        if (target.id === 'signupBtn') { user ? signOut() : openAuth('signup'); }
        if (target.id === 'signOutBtn') signOut();
        
        if (target.classList.contains('js-request')) {
            if (!user) { showAppModal("Login Required", "You must be logged in to request a service."); return; }
            if (user.role !== 'CLIENT') { showAppModal("Access Denied", "Only clients can request services."); return; }
            const service = load(STORAGE_KEYS.SERVICES).find(s => s.id === target.dataset.id);
            const requests = load(STORAGE_KEYS.REQUESTS);
            requests.unshift({ id: 'r_' + Date.now(), serviceId: service.id, title: service.title, clientId: user.id, clientName: user.name, status: 'NEW' });
            save(STORAGE_KEYS.REQUESTS, requests);
            showAppModal("Request Submitted!", `Your request for "${service.title}" has been received. Track it in your dashboard.`);
        }
        
        const action = target.dataset.action;
        if (action) {
            if (action === 'status') {
                const { id, status } = target.dataset;
                let requests = load(STORAGE_KEYS.REQUESTS);
                const reqIndex = requests.findIndex(r => r.id === id);
                if (reqIndex > -1) {
                    requests[reqIndex].status = status;
                    save(STORAGE_KEYS.REQUESTS, requests);
                    renderDashboard();
                }
            }
            if (action === 'upload') {
                const requestId = target.dataset.requestId;
                const input = document.querySelector(`.file-input-request[data-request-id="${requestId}"]`);
                if (!input || input.files.length === 0) { showAppModal("Upload Error", "Please select one or more files to upload."); return; }
                const docs = load(STORAGE_KEYS.DOCS);
                for(const file of input.files) { docs.unshift({ id: 'd_' + Date.now(), userId: user.id, requestId: requestId, name: file.name }); }
                save(STORAGE_KEYS.DOCS, docs);
                renderDashboard();
                showAppModal("Success", `${input.files.length} file(s) uploaded successfully.`);
                input.value = '';
            }
            if(action === 'summarizeBtn') { /* logic moved to dedicated listener */ }
            if (action.includes('close-modal')) {
                target.closest('.modal').classList.remove('is-visible');
                target.closest('.modal').classList.add('d-none');
            }
        }
    });

    const summarizeBtn = byId('summarizeBtn');
    if (summarizeBtn) {
        summarizeBtn.addEventListener('click', async (e) => {
            const btn = e.target;
            const output = byId('summaryOutput');
            btn.disabled = true;
            btn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Generating...`;
            output.textContent = '';
            const openRequests = load(STORAGE_KEYS.REQUESTS).filter(r => r.status !== 'DONE');
            if (openRequests.length === 0) {
                output.textContent = "No open requests to summarize.";
                btn.disabled = false;
                btn.textContent = 'Generate Summary';
                return;
            }
            const requestText = openRequests.map(r => `- ${r.title} for ${r.clientName} (Status: ${r.status})`).join('\n');
            const prompt = `As a senior CA, briefly summarize and prioritize these open client requests:\n\n${requestText}`;
            const summary = await callGemini(prompt);
            output.textContent = summary;
            btn.disabled = false;
            btn.textContent = 'Generate Summary';
        });
    }


    document.body.addEventListener('submit', e => {
        if (e.target.id === 'authForm') {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target).entries());
            const users = load(STORAGE_KEYS.USERS);
            const mode = e.target.querySelector('select[name="role"]') ? 'signup' : 'login';
            try {
                if (mode === 'signup') {
                    if (users.find(u => u.email === data.email)) throw new Error('An account with this email already exists.');
                    const newUser = { id: 'u_' + Date.now(), ...data };
                    users.push(newUser);
                    save(STORAGE_KEYS.USERS, users);
                    save(STORAGE_KEYS.CURRENT, {id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role});
                } else {
                    const user = users.find(u => u.email === data.email && u.password === data.password);
                    if (!user) throw new Error('Invalid email or password.');
                    save(STORAGE_KEYS.CURRENT, {id: user.id, name: user.name, email: user.email, role: user.role});
                }
                const modal = byId('authModal');
                modal.classList.remove('is-visible');
                modal.classList.add('d-none');
                window.location.href = 'dashboard.html';
            } catch (err) { 
                showAppModal("Authentication Error", err.message);
            }
        }
        if (e.target.id === 'contactForm'){
            e.preventDefault();
            showAppModal("Message Sent!", "Thank you for reaching out. We will get back to you shortly.");
            e.target.reset();
        }
    });

    initPage();
});

