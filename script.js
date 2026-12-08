/* =========================================================
   SISTEMAN MATERIAIS DE CONSTRUÇÃO — script.js
   Interatividade: menu, scroll, animações, formulário
   ========================================================= */

(function () {
    'use strict';

    /* ---------------------------------------------------------
       1. MENU MOBILE (TOGGLE)
       --------------------------------------------------------- */
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function () {
            const isOpen = nav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
            }
        });

        // Fecha o menu ao clicar em qualquer link
        navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                nav.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
                const icon = menuToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars';
            });
        });

        // Fecha o menu ao clicar fora
        document.addEventListener('click', function (e) {
            if (
                nav.classList.contains('open') &&
                !nav.contains(e.target) &&
                !menuToggle.contains(e.target)
            ) {
                nav.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
                const icon = menuToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars';
            }
        });
    }

    /* ---------------------------------------------------------
       2. HEADER COM EFEITO AO ROLAR
       --------------------------------------------------------- */
    const header = document.getElementById('header');
    const backToTop = document.getElementById('backToTop');

    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;

        if (header) {
            header.classList.toggle('scrolled', scrollY > 30);
        }

        if (backToTop) {
            backToTop.classList.toggle('show', scrollY > 500);
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    /* ---------------------------------------------------------
       3. BOTÃO VOLTAR AO TOPO
       --------------------------------------------------------- */
    if (backToTop) {
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------------------------------------------------------
       4. LINK ATIVO CONFORME SEÇÃO VISÍVEL
       --------------------------------------------------------- */
    const sections = document.querySelectorAll('section[id]');

    function setActiveLink() {
        const scrollY = window.scrollY + 120;

        sections.forEach(function (section) {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector('.nav-link[href="#' + id + '"]');

            if (link) {
                if (scrollY >= top && scrollY < top + height) {
                    navLinks.forEach(function (l) { l.classList.remove('active'); });
                    link.classList.add('active');
                }
            }
        });
    }

    window.addEventListener('scroll', setActiveLink, { passive: true });

    /* ---------------------------------------------------------
       5. ANIMAÇÕES DE ENTRADA (INTERSECTION OBSERVER)
       --------------------------------------------------------- */
    const revealTargets = document.querySelectorAll(
        '.section-header, .sobre-text, .sobre-visual, .produto-card, ' +
        '.info-card, .contato-item, .contato-form-wrap, .privacidade-bloco, ' +
        '.privacidade-intro, .sobre-card, .produtos-cta'
    );

    if ('IntersectionObserver' in window) {
        revealTargets.forEach(function (el) { el.classList.add('reveal'); });

        const observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        revealTargets.forEach(function (el) { observer.observe(el); });
    }

    /* ---------------------------------------------------------
       6. CONTADORES ANIMADOS (HERO STATS)
       --------------------------------------------------------- */
    const statNumbers = document.querySelectorAll('.stat-number');

    function animateCounter(el) {
        const raw = el.textContent.trim();
        const match = raw.match(/([\d.]+)(\+?)/);
        if (!match) return;

        const target = parseFloat(match[1].replace(/\./g, ''));
        const suffix = match[2] || '';
        const duration = 1600;
        const start = performance.now();

        function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);

            let formatted;
            if (target >= 1000) {
                formatted = current.toLocaleString('pt-BR');
            } else {
                formatted = String(current);
            }

            el.textContent = formatted + suffix;

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                let finalFormatted;
                if (target >= 1000) {
                    finalFormatted = target.toLocaleString('pt-BR');
                } else {
                    finalFormatted = String(target);
                }
                el.textContent = finalFormatted + suffix;
            }
        }

        requestAnimationFrame(tick);
    }

    if (statNumbers.length && 'IntersectionObserver' in window) {
        const statObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        statObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.5 }
        );

        statNumbers.forEach(function (el) { statObserver.observe(el); });
    }

    /* ---------------------------------------------------------
       7. MÁSCARA DE TELEFONE
       --------------------------------------------------------- */
    const telefoneInput = document.getElementById('telefone');

    function maskPhone(value) {
        value = value.replace(/\D/g, '');
        value = value.slice(0, 11);

        if (value.length <= 10) {
            value = value.replace(/^(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{4})(\d)/, '$1-$2');
        } else {
            value = value.replace(/^(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
        }

        return value;
    }

    if (telefoneInput) {
        telefoneInput.addEventListener('input', function () {
            const pos = this.selectionStart;
            this.value = maskPhone(this.value);
        });
    }

    /* ---------------------------------------------------------
       8. VALIDAÇÃO E FEEDBACK DO FORMULÁRIO
       --------------------------------------------------------- */
    const form = document.getElementById('formOrcamento');

    function showFieldError(field, message) {
        clearFieldError(field);
        field.style.borderColor = '#dc2626';
        field.style.background = '#fef2f2';

        const error = document.createElement('small');
        error.className = 'field-error';
        error.style.color = '#dc2626';
        error.style.fontSize = '0.78rem';
        error.style.marginTop = '4px';
        error.style.display = 'block';
        error.textContent = message;
        field.parentElement.appendChild(error);
    }

    function clearFieldError(field) {
        field.style.borderColor = '';
        field.style.background = '';
        const existing = field.parentElement.querySelector('.field-error');
        if (existing) existing.remove();
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    if (form) {
        const campos = ['nome', 'email', 'telefone', 'mensagem'];

        campos.forEach(function (id) {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', function () { clearFieldError(el); });
            }
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const nome = document.getElementById('nome');
            const email = document.getElementById('email');
            const telefone = document.getElementById('telefone');
            const mensagem = document.getElementById('mensagem');

            let valido = true;

            if (!nome.value.trim() || nome.value.trim().length < 3) {
                showFieldError(nome, 'Informe seu nome completo (mín. 3 caracteres).');
                valido = false;
            }

            if (!email.value.trim() || !validateEmail(email.value.trim())) {
                showFieldError(email, 'Informe um e-mail válido.');
                valido = false;
            }

            const telDigits = telefone.value.replace(/\D/g, '');
            if (telDigits.length < 10 || telDigits.length > 11) {
                showFieldError(telefone, 'Informe um telefone válido com DDD.');
                valido = false;
            }

            if (!mensagem.value.trim() || mensagem.value.trim().length < 10) {
                showFieldError(mensagem, 'Descreva sua necessidade (mín. 10 caracteres).');
                valido = false;
            }

            if (!valido) {
                const firstError = form.querySelector('.field-error');
                if (firstError) {
                    firstError.parentElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                }
                return;
            }

            // Feedback de sucesso (envio real depende de backend)
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalHTML = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

            setTimeout(function () {
                submitBtn.style.background = 'linear-gradient(135deg, #16a34a, #128a3e)';
                submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Solicitação enviada!';

                form.reset();
                campos.forEach(function (id) {
                    const el = document.getElementById(id);
                    if (el) clearFieldError(el);
                });

                setTimeout(function () {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalHTML;
                    submitBtn.style.background = '';
                }, 3000);
            }, 1200);
        });
    }

    /* ---------------------------------------------------------
       9. SCROLL SUAVE PARA LINKS INTERNOS (FALLBACK)
       --------------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href.length < 2) return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerOffset = 90;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ---------------------------------------------------------
       10. ANO DINÂMICO NO FOOTER (opcional, se quiser)
       --------------------------------------------------------- */
    // Mantido estático em 2026 conforme briefing.
    // Caso queira dinâmico, descomente abaixo:
    // const yearEl = document.querySelector('.footer-bottom p');
    // if (yearEl) {
    //     yearEl.innerHTML = yearEl.innerHTML.replace(/\d{4}/, new Date().getFullYear());
    // }

})();
