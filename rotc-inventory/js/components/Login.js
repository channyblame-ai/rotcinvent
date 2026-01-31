/* Login.js - Authentication Screen */
import { login, registerOfficer } from '../store.js';
import { renderDashboard } from './Dashboard.js';

export function renderLogin(container) {
    let mode = 'LOGIN'; // 'LOGIN' or 'REGISTER'
    let currentPin = '';

    function render() {
        container.innerHTML = `
            <div class="login-wrapper flex-center" style="height: 100%; width: 100%;">
                <div class="glass-panel login-card">
                    <div class="login-header">
                        <i data-lucide="shield" class="logo-icon"></i>
                        <h1>ROTC COMMAND</h1>
                        <p>${mode === 'LOGIN' ? 'ENTER ACCESS PIN' : 'NEW OFFICER REGISTRATION'}</p>
                    </div>

                    ${mode === 'REGISTER' ? `
                        <div class="input-group">
                            <input type="text" id="reg-name" placeholder="OFFICER NAME" class="glass-input" autocomplete="off">
                        </div>
                    ` : ''}

                    <div class="pin-display flex-center">
                        ${Array(4).fill(0).map((_, i) => `
                            <div class="pin-dot ${currentPin.length > i ? 'active' : ''}"></div>
                        `).join('')}
                    </div>

                    <div class="numpad">
                        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'Enter'].map(key => `
                            <button class="numpad-btn ${key === 'Enter' ? 'enter-btn' : ''} ${key === 'C' ? 'clear-btn' : ''}" data-key="${key}">
                                ${key === 'Enter' ? '<i data-lucide="arrow-right"></i>' : key}
                            </button>
                        `).join('')}
                    </div>

                    <div class="login-footer">
                        <button id="toggle-mode" class="text-btn">
                            ${mode === 'LOGIN' ? 'REGISTER NEW OFFICER' : 'BACK TO LOGIN'}
                        </button>
                    </div>
                </div>
            </div>
            
            <style>
                .login-card {
                    padding: 40px;
                    border-radius: var(--radius-lg);
                    width: 100%;
                    max-width: 400px;
                    text-align: center;
                    animation: slideUp 0.5s ease-out;
                }

                .login-header h1 {
                    font-family: var(--font-mono);
                    color: var(--primary);
                    margin: 10px 0 5px;
                    font-size: 1.5rem;
                }
                
                .logo-icon {
                    width: 48px;
                    height: 48px;
                    color: var(--primary);
                }

                .pin-display {
                    margin: 30px 0;
                    gap: 15px;
                    height: 20px;
                }

                .pin-dot {
                    width: 12px;
                    height: 12px;
                    border-radius: 50%;
                    border: 2px solid var(--text-muted);
                    transition: 0.2s;
                }

                .pin-dot.active {
                    background: var(--primary);
                    border-color: var(--primary);
                    box-shadow: 0 0 10px var(--primary-glow);
                }

                .numpad {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 15px;
                    margin-bottom: 20px;
                }

                .numpad-btn {
                    height: 60px;
                    border: 1px solid var(--glass-border);
                    background: rgba(255,255,255,0.05);
                    color: var(--text-main);
                    border-radius: var(--radius-md);
                    font-size: 1.25rem;
                    font-family: var(--font-mono);
                    cursor: pointer;
                    transition: 0.1s;
                }

                .numpad-btn:active {
                    background: rgba(255,255,255,0.1);
                    transform: scale(0.95);
                }

                .enter-btn {
                    background: var(--primary);
                    color: #000;
                    grid-column: span 1;
                }

                .clear-btn {
                    color: var(--danger);
                }

                .glass-input {
                    width: 100%;
                    background: rgba(0,0,0,0.3);
                    border: 1px solid var(--glass-border);
                    padding: 12px;
                    color: white;
                    border-radius: var(--radius-sm);
                    margin-bottom: 10px;
                    font-family: var(--font-mono);
                    text-transform: uppercase;
                }
                
                .text-btn {
                    background: none;
                    border: none;
                    color: var(--text-muted);
                    font-size: 0.8rem;
                    cursor: pointer;
                    text-decoration: underline;
                }
                
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            </style>
        `;
        lucide.createIcons();

        // Bind Events
        container.querySelectorAll('.numpad-btn').forEach(btn => {
            btn.addEventListener('click', () => handleKey(btn.dataset.key));
        });

        container.querySelector('#toggle-mode').addEventListener('click', () => {
            mode = mode === 'LOGIN' ? 'REGISTER' : 'LOGIN';
            currentPin = '';
            render();
        });
    }

    async function handleKey(key) {
        if (key === 'C') {
            currentPin = '';
        } else if (key === 'Enter') {
            await handleSubmit();
        } else {
            if (currentPin.length < 4) currentPin += key;
        }

        // Re-render only PIN dots (optimization: could target DOM directly, but re-render is fast enough here)
        // Check local re-render vs full re-render
        // Full re-render causes input loss if registering name, so we should be careful.
        // Let's just update the dots manually to preserve input state.
        updateDots();
    }

    function updateDots() {
        const dots = container.querySelectorAll('.pin-dot');
        dots.forEach((dot, i) => {
            if (currentPin.length > i) dot.classList.add('active');
            else dot.classList.remove('active');
        });
    }

    async function handleSubmit() {
        if (currentPin.length !== 4) return; // Flash error?

        if (mode === 'LOGIN') {
            const res = await login(currentPin);
            if (res.success) {
                renderDashboard(container);
            } else {
                alert('INVALID PIN'); // Replace with Toast later
                currentPin = '';
                updateDots();
            }
        } else {
            const nameInput = container.querySelector('#reg-name');
            const name = nameInput ? nameInput.value.trim() : '';
            if (!name) {
                alert('NAME REQUIRED'); return;
            }
            try {
                await registerOfficer(name, currentPin);
                alert('OFFICER REGISTERED. PLEASE LOGIN.');
                mode = 'LOGIN';
                currentPin = '';
                render();
            } catch (e) {
                alert(e.message);
                currentPin = '';
                updateDots();
            }
        }
    }

    render();
}
