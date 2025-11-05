// Mobile Menu Toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Active Navigation on Scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveNav() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNav);

// Animated Counter for Hero Stats
function animateCounter(element, target, duration = 2000) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Intersection Observer for Counter Animation
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'));
                animateCounter(stat, target);
            });
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    statsObserver.observe(heroStats);
}

// Code Scanner Demo
const scanBtn = document.getElementById('scanBtn');
const codeInput = document.getElementById('codeInput');
const scanResults = document.getElementById('scanResults');
const loadSample = document.getElementById('loadSample');

// Sample ABAP code with vulnerabilities
const sampleCode = `* Sample ABAP Code with Security Issues
REPORT zsecurity_test.

DATA: lv_password TYPE string VALUE 'Admin123!',
      lv_api_key TYPE string VALUE 'sk-1234567890abcdef',
      lv_user_input TYPE string,
      lv_sql TYPE string,
      lv_file_path TYPE string.

* SQL Injection Vulnerability
CONCATENATE 'SELECT * FROM users WHERE name = '''
            lv_user_input ''''
            INTO lv_sql.
EXEC SQL.
  EXECUTE IMMEDIATE :lv_sql.
ENDEXEC.

* Directory Traversal Vulnerability
lv_file_path = lv_user_input.
OPEN DATASET lv_file_path FOR INPUT IN TEXT MODE.

* XSS Vulnerability
WRITE: / lv_user_input.

* Weak Cryptography
CALL FUNCTION 'SSF_KRN_ENCRYPT'
  EXPORTING
    algorithm = 'DES'  " Weak algorithm
    str_input = 'sensitive data'
  IMPORTING
    str_output = lv_encrypted.

* Command Injection
CONCATENATE 'ls -la ' lv_user_input INTO lv_command.
CALL 'SYSTEM' ID 'COMMAND' FIELD lv_command.`;

if (loadSample) {
    loadSample.addEventListener('click', () => {
        codeInput.value = sampleCode;
    });
}

// Simulated vulnerability detection
function scanABAPCode(code) {
    const vulnerabilities = [];

    // Check for hardcoded credentials
    const passwordRegex = /password\s*=\s*['"]([^'"]+)['"]/gi;
    const apiKeyRegex = /api[_-]?key\s*=\s*['"]([^'"]+)['"]/gi;

    let match;
    while ((match = passwordRegex.exec(code)) !== null) {
        vulnerabilities.push({
            type: 'Hardcoded Credential',
            severity: 'HIGH',
            line: getLineNumber(code, match.index),
            description: `Hardcoded password found: "${match[1]}". Store credentials securely using configuration or credential management systems.`
        });
    }

    while ((match = apiKeyRegex.exec(code)) !== null) {
        vulnerabilities.push({
            type: 'Hardcoded API Key',
            severity: 'HIGH',
            line: getLineNumber(code, match.index),
            description: `Hardcoded API key found: "${match[1]}". Use environment variables or secure vaults for API keys.`
        });
    }

    // Check for SQL Injection
    if (code.includes('EXECUTE IMMEDIATE') && code.includes('CONCATENATE')) {
        const sqlInjectionLine = getLineNumber(code, code.indexOf('EXECUTE IMMEDIATE'));
        vulnerabilities.push({
            type: 'SQL Injection',
            severity: 'HIGH',
            line: sqlInjectionLine,
            description: 'Dynamic SQL execution with user input detected. Use parameterized queries or input validation to prevent SQL injection.'
        });
    }

    // Check for Directory Traversal
    if (code.includes('OPEN DATASET') && code.includes('user_input')) {
        const traversalLine = getLineNumber(code, code.indexOf('OPEN DATASET'));
        vulnerabilities.push({
            type: 'Directory Traversal',
            severity: 'HIGH',
            line: traversalLine,
            description: 'File path constructed from user input. Validate and sanitize file paths to prevent directory traversal attacks.'
        });
    }

    // Check for XSS
    if (code.match(/WRITE.*user_input/i)) {
        const xssLine = getLineNumber(code, code.search(/WRITE.*user_input/i));
        vulnerabilities.push({
            type: 'Cross-Site Scripting (XSS)',
            severity: 'MEDIUM',
            line: xssLine,
            description: 'User input displayed without sanitization. Encode output to prevent XSS attacks.'
        });
    }

    // Check for weak cryptography
    if (code.includes('algorithm') && code.includes('DES')) {
        const weakCryptoLine = getLineNumber(code, code.indexOf("algorithm = 'DES'"));
        vulnerabilities.push({
            type: 'Weak Cryptographic Algorithm',
            severity: 'MEDIUM',
            line: weakCryptoLine,
            description: 'DES is a weak encryption algorithm. Use AES-256 or other modern encryption standards.'
        });
    }

    // Check for command injection
    if (code.includes("CALL 'SYSTEM'") && code.includes('user_input')) {
        const cmdInjectionLine = getLineNumber(code, code.indexOf("CALL 'SYSTEM'"));
        vulnerabilities.push({
            type: 'Command Injection',
            severity: 'HIGH',
            line: cmdInjectionLine,
            description: 'System command execution with user input. Avoid executing system commands or use strict input validation.'
        });
    }

    return vulnerabilities;
}

function getLineNumber(code, index) {
    return code.substring(0, index).split('\n').length;
}

function displayResults(vulnerabilities) {
    if (vulnerabilities.length === 0) {
        scanResults.innerHTML = `
            <div class="results-placeholder">
                <i class="fas fa-check-circle fa-3x" style="color: var(--success-color);"></i>
                <p>No vulnerabilities detected!</p>
            </div>
        `;
        return;
    }

    let html = '';
    vulnerabilities.forEach((vuln, index) => {
        const severityClass = vuln.severity === 'HIGH' ? 'severity-high' : 'severity-medium';
        html += `
            <div class="vulnerability-item" style="animation: fadeInUp 0.3s ease-out ${index * 0.1}s forwards; opacity: 0;">
                <div class="vulnerability-header">
                    <div class="vulnerability-type">
                        <i class="fas fa-exclamation-triangle"></i> ${vuln.type}
                    </div>
                    <span class="vulnerability-severity ${severityClass}">${vuln.severity}</span>
                </div>
                <div class="vulnerability-line">Line ${vuln.line}</div>
                <div class="vulnerability-desc">${vuln.description}</div>
            </div>
        `;
    });

    scanResults.innerHTML = html;
}

if (scanBtn) {
    scanBtn.addEventListener('click', () => {
        const code = codeInput.value.trim();

        if (!code) {
            scanResults.innerHTML = `
                <div class="results-placeholder">
                    <i class="fas fa-info-circle fa-3x" style="color: var(--warning-color);"></i>
                    <p>Please enter some ABAP code to scan</p>
                </div>
            `;
            return;
        }

        // Show scanning animation
        scanResults.innerHTML = `
            <div class="results-placeholder">
                <i class="fas fa-spinner fa-spin fa-3x"></i>
                <p>Scanning code...</p>
            </div>
        `;

        // Simulate scanning delay
        setTimeout(() => {
            const vulnerabilities = scanABAPCode(code);
            displayResults(vulnerabilities);
        }, 1500);
    });
}

// Scroll Reveal Animation
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe feature cards
document.querySelectorAll('.feature-card, .pricing-card, .doc-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(card);
});

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
    } else {
        navbar.style.boxShadow = 'none';
    }

    lastScroll = currentScroll;
});

// Copy code to clipboard functionality
document.querySelectorAll('.doc-card pre').forEach(pre => {
    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn btn-small';
    copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
    copyBtn.style.position = 'absolute';
    copyBtn.style.top = '10px';
    copyBtn.style.right = '10px';
    copyBtn.style.opacity = '0';
    copyBtn.style.transition = 'opacity 0.3s';

    pre.style.position = 'relative';
    pre.appendChild(copyBtn);

    pre.addEventListener('mouseenter', () => {
        copyBtn.style.opacity = '1';
    });

    pre.addEventListener('mouseleave', () => {
        copyBtn.style.opacity = '0';
    });

    copyBtn.addEventListener('click', () => {
        const code = pre.querySelector('code').textContent;
        navigator.clipboard.writeText(code).then(() => {
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => {
                copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
            }, 2000);
        });
    });
});

// Easter egg: Konami code
let konamiCode = [];
const konamiPattern = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);

    if (konamiCode.join(',') === konamiPattern.join(',')) {
        document.body.style.animation = 'rainbow 2s infinite';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 5000);
    }
});

// Add rainbow animation
const style = document.createElement('style');
style.textContent = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;
document.head.appendChild(style);

console.log('🛡️ ABAP Code Scanner - Web Interface Loaded');
console.log('💡 Try the Konami code for a surprise!');
