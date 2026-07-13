/**
 * app.js
 * Lógica de controle e interface do site de imóveis
 */

document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initMobileMenu();
    initContactForm();

    // Identificar em qual página estamos
    const isListingPage = document.getElementById("listing-layout") !== null;
    const isHomePage = document.getElementById("hero-section") !== null;

    if (isHomePage) {
        loadHomeProperties();
        initHomeFilters();
    } else if (isListingPage) {
        loadListingProperties();
    }

    // Configurar fechamento de modals
    const modalCloseBtn = document.querySelector(".modal-close");
    const modalOverlay = document.querySelector(".modal-overlay");
    if (modalCloseBtn && modalOverlay) {
        modalCloseBtn.addEventListener("click", closeModal);
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }
});

/* ==========================================================================
   Header & Menu Mobile
   ========================================================================== */
function initHeader() {
    const header = document.getElementById("main-header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });
}

function initMobileMenu() {
    const menuToggle = document.querySelector(".menu-toggle");
    const navMenu = document.querySelector(".nav-menu");

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", () => {
            navMenu.classList.toggle("active");
            const isOpen = navMenu.classList.contains("active");
            menuToggle.innerHTML = isOpen ? "&#x2715;" : "&#x2630;"; // Unicode X e Hambúrguer
        });

        // Fechar menu ao clicar em links
        navMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("active");
                menuToggle.innerHTML = "&#x2630;";
            });
        });
    }
}

/* ==========================================================================
   Helper para Formatação
   ========================================================================== */
function formatCurrency(value) {
    if (!value || value === 0) return "Sob Consulta";
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0
    }).format(value);
}

/* ==========================================================================
   Geração dos Cards de Imóveis
   ========================================================================== */
function createPropertyCard(property) {
    const priceFormatted = property.preco > 0 ? formatCurrency(property.preco) : "Sob Consulta";
    
    // Status formatado legível
    const statusLabels = {
        lancamento: "Breve Lançamento",
        obras: "Em Obras",
        pronto: "Pronto para Morar"
    };
    const statusLabel = statusLabels[property.status] || property.status;

    return `
        <article class="property-card" data-id="${property.id}">
            <div class="property-thumb">
                <span class="property-badge-status status-${property.status}">${statusLabel}</span>
                <span class="property-badge-type">${property.tipo}</span>
                <img src="${property.imagem_destaque}" alt="${property.title}" loading="lazy">
            </div>
            <div class="property-content">
                <div class="property-location">
                    <svg width="14" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    <span>${property.bairro}, ${property.cidade}</span>
                </div>
                <h3 class="property-title">${property.title}</h3>
                <p class="property-desc">${property.descricao}</p>
                <div class="property-features">
                    <div class="feature-item" title="Área Privativa">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                        <span>${property.area} m²</span>
                    </div>
                    ${property.quartos > 0 ? `
                    <div class="feature-item" title="Quartos">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4v16M22 4v16M2 8h20M2 14h20M6 8v6M18 8v6"></path></svg>
                        <span>${property.quartos} Qts</span>
                    </div>` : ''}
                    ${property.vagas > 0 ? `
                    <div class="feature-item" title="Vagas de Garagem">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2" ry="2"></rect><circle cx="12" cy="16" r="1.5"></circle><path d="M2 16h6"></path></svg>
                        <span>${property.vagas} Vag${property.vagas > 1 ? 'as' : 'a'}</span>
                    </div>` : ''}
                </div>
                <div class="property-footer">
                    <div class="property-price">
                        <span>A partir de</span>
                        <span class="${property.preco === 0 ? 'sob-consulta' : ''}">${priceFormatted}</span>
                    </div>
                    <button class="btn btn-secondary btn-sm btn-details" onclick="openPropertyDetails(${property.id})">Detalhes</button>
                </div>
            </div>
        </article>
    `;
}

/* ==========================================================================
   Home Page Logic
   ========================================================================== */
let allProperties = [];

async function loadHomeProperties() {
    const featuredGrid = document.querySelector("#featured-launches .property-grid");
    if (!featuredGrid) return;

    featuredGrid.innerHTML = `<div class="loading" style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Carregando lançamentos...</div>`;
    
    try {
        allProperties = await fetchProperties();
        
        // Filtrar apenas propriedades de Destaque
        const featured = allProperties.filter(prop => prop.destaque);
        
        if (featured.length === 0) {
            featuredGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Nenhum lançamento em destaque encontrado.</p>`;
            return;
        }

        featuredGrid.innerHTML = featured.map(createPropertyCard).join('');
        initCarousel("home-featured-grid", "btn-featured-prev", "btn-featured-next");
    } catch (error) {
        featuredGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--accent);">Erro ao carregar os dados dos imóveis.</p>`;
    }
}

function initHomeFilters() {
    const filterForm = document.querySelector(".filter-form");
    if (!filterForm) return;

    filterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const tipo = document.getElementById("home-filter-tipo").value;
        const status = document.getElementById("home-filter-status").value;
        const cidade = document.getElementById("home-filter-cidade").value;
        const preco = document.getElementById("home-filter-preco") ? document.getElementById("home-filter-preco").value : "";

        // Redireciona para imoveis.html com parâmetros de query
        const queryParams = new URLSearchParams();
        if (tipo) queryParams.set("tipo", tipo);
        if (status) queryParams.set("status", status);
        if (cidade) queryParams.set("cidade", cidade);
        if (preco) queryParams.set("preco", preco);

        window.location.href = `imoveis.html?${queryParams.toString()}`;
    });
}

/* ==========================================================================
   Listagem Completa de Imóveis (imoveis.html)
   ========================================================================== */
async function loadListingProperties() {
    const listingGrid = document.querySelector("#properties-grid");
    if (!listingGrid) return;

    listingGrid.innerHTML = `<div class="loading" style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Carregando imóveis...</div>`;

    try {
        allProperties = await fetchProperties();
        
        // Ler parâmetros da URL para aplicar filtros iniciais
        const params = new URLSearchParams(window.location.search);
        
        const initialTipo = params.get("tipo") || "";
        const initialStatus = params.get("status") || "";
        const initialCidade = params.get("cidade") || "";
        const initialPreco = params.get("preco") || "";

        // Preencher elementos de filtro da sidebar se existirem
        const sidebarTipo = document.getElementById("sidebar-tipo");
        const sidebarStatus = document.getElementById("sidebar-status");
        const sidebarCidade = document.getElementById("sidebar-cidade");
        const sidebarPreco = document.getElementById("sidebar-preco");

        if (sidebarTipo) sidebarTipo.value = initialTipo;
        if (sidebarStatus) sidebarStatus.value = initialStatus;
        if (sidebarCidade) sidebarCidade.value = initialCidade;
        if (sidebarPreco && initialPreco) {
            sidebarPreco.value = initialPreco;
            const priceValueLabel = document.getElementById("price-value");
            if (priceValueLabel) {
                priceValueLabel.textContent = formatCurrency(initialPreco);
            }
        }

        // Inicializar listeners nos filtros da sidebar
        const filterElements = [sidebarTipo, sidebarStatus, sidebarCidade, document.getElementById("sidebar-preco")];
        filterElements.forEach(el => {
            if (el) {
                el.addEventListener("change", applySidebarFilters);
                el.addEventListener("input", applySidebarFilters);
            }
        });

        // Configurar valor de exibição do slider de preço
        const priceSlider = document.getElementById("sidebar-preco");
        const priceValueLabel = document.getElementById("price-value");
        if (priceSlider && priceValueLabel) {
            priceSlider.addEventListener("input", (e) => {
                priceValueLabel.textContent = e.target.value === "4000000" ? "Qualquer valor" : formatCurrency(e.target.value);
            });
        }

        applySidebarFilters();
        initCarousel("properties-grid", "btn-listing-prev", "btn-listing-next");
    } catch (error) {
        listingGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--accent);">Erro ao obter a listagem de imóveis.</p>`;
    }
}

function applySidebarFilters() {
    const grid = document.querySelector("#properties-grid");
    const resultCount = document.getElementById("results-count");
    if (!grid) return;

    const tipo = document.getElementById("sidebar-tipo")?.value || "";
    const status = document.getElementById("sidebar-status")?.value || "";
    const cidade = document.getElementById("sidebar-cidade")?.value || "";
    const precoMax = parseFloat(document.getElementById("sidebar-preco")?.value) || 4000000;

    let filtered = allProperties.filter(prop => {
        const matchesTipo = tipo === "" || prop.tipo === tipo;
        const matchesStatus = status === "" || prop.status === status;
        const matchesCidade = cidade === "" || prop.cidade.toLowerCase() === cidade.toLowerCase();
        
        // Se preço for 0 (Sob consulta), dependendo do critério do cliente, pode ou não aparecer no filtro. 
        // Aqui assumimos que "Sob Consulta" ou preço inferior ou igual ao filtro é válido.
        const matchesPreco = prop.preco === 0 || prop.preco <= precoMax || precoMax === 4000000;

        return matchesTipo && matchesStatus && matchesCidade && matchesPreco;
    });

    // Ordenar (Opcional - exemplo básico por menor preço)
    const sortBy = document.getElementById("sort-by")?.value;
    if (sortBy === "preco-asc") {
        filtered.sort((a, b) => (a.preco || Infinity) - (b.preco || Infinity));
    } else if (sortBy === "preco-desc") {
        filtered.sort((a, b) => b.preco - a.preco);
    }

    if (resultCount) {
        resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
    }

    if (filtered.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 40px 0;">Nenhum imóvel corresponde aos filtros selecionados.</p>`;
        return;
    }

    grid.innerHTML = filtered.map(createPropertyCard).join('');
}

// Vincula a ordenação se houver mudança
const sortSelect = document.getElementById("sort-by");
if (sortSelect) {
    sortSelect.addEventListener("change", applySidebarFilters);
}

/* ==========================================================================
   Modal / Detalhes de Imóveis & Carrossel
   ========================================================================== */
let currentModalSlideIndex = 0;
let modalSlidesCount = 0;

function openPropertyDetails(id) {
    const property = allProperties.find(p => p.id === id);
    if (!property) return;

    const overlay = document.querySelector(".modal-overlay");
    const container = document.querySelector(".modal-container");
    if (!overlay || !container) return;

    const priceText = property.preco > 0 ? formatCurrency(property.preco) : "Sob Consulta";
    
    // Status formatado legível
    const statusLabels = {
        lancamento: "Breve Lançamento",
        obras: "Em Obras",
        pronto: "Pronto para Morar"
    };
    const statusLabel = statusLabels[property.status] || property.status;

    // Mesclar a imagem de destaque com a galeria para exibir no carrossel
    const carouselImages = [property.imagem_destaque, ...(property.galeria || [])];
    currentModalSlideIndex = 0;
    modalSlidesCount = carouselImages.length;

    container.innerHTML = `
        <button class="modal-close" onclick="closeModal()">&#x2715;</button>
        <div class="modal-hero">
            <img src="${property.imagem_destaque}" alt="${property.title}">
        </div>
        <div class="modal-body">
            <div class="modal-title-row">
                <div>
                    <span class="property-badge-status status-${property.status}" style="position: static; display: inline-block; margin-bottom: 12px;">${statusLabel}</span>
                    <h2>${property.title}</h2>
                    <p style="color: var(--text-secondary); margin-top: 6px;">${property.bairro}, ${property.cidade}</p>
                </div>
                <div class="modal-price-tag">${priceText}</div>
            </div>
            
            <div class="modal-features-row">
                <div class="feature-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                    <span><strong>${property.area} m²</strong> de área</span>
                </div>
                ${property.quartos > 0 ? `
                <div class="feature-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4v16M22 4v16M2 8h20M2 14h20M6 8v6M18 8v6"></path></svg>
                    <span><strong>${property.quartos}</strong> Quartos</span>
                </div>` : ''}
                ${property.vagas > 0 ? `
                <div class="feature-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2" ry="2"></rect><circle cx="12" cy="16" r="1.5"></circle><path d="M2 16h6"></path></svg>
                    <span><strong>${property.vagas}</strong> Vagas</span>
                </div>` : ''}
            </div>

            <h3 class="modal-desc-title">Sobre o Lançamento</h3>
            <p class="modal-desc-content">${property.descricao}</p>

            ${carouselImages.length > 0 ? `
                <h3 class="modal-desc-title" style="margin-bottom: 16px;">Galeria de Fotos</h3>
                <div class="modal-carousel">
                    <div class="modal-carousel-track-wrapper">
                        <div class="modal-carousel-track" id="modal-carousel-track">
                            ${carouselImages.map(img => `<img src="${img}" class="modal-carousel-slide" alt="Foto da Galeria">`).join('')}
                        </div>
                    </div>
                    ${carouselImages.length > 1 ? `
                        <button class="modal-carousel-btn prev" onclick="moveModalCarousel(-1)" aria-label="Anterior">&larr;</button>
                        <button class="modal-carousel-btn next" onclick="moveModalCarousel(1)" aria-label="Próximo">&rarr;</button>
                        <div class="modal-carousel-dots" id="modal-carousel-dots">
                            ${carouselImages.map((_, idx) => `<span class="modal-carousel-dot ${idx === 0 ? 'active' : ''}" onclick="setModalCarouselSlide(${idx})"></span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            ` : ''}

            <div style="background: var(--bg-dark); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
                <div>
                    <h4 style="color: var(--white); margin-bottom: 4px;">Ficou interessado?</h4>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">Fale com um especialista agora e garanta condições especiais.</p>
                </div>
                <button class="btn btn-primary" onclick="contactAboutProperty('${property.title}')">
                    Quero Saber Mais
                </button>
            </div>
        </div>
    `;

    overlay.classList.add("active");
    document.body.style.overflow = "hidden"; // Travar scroll de fundo
}

function moveModalCarousel(direction) {
    currentModalSlideIndex = (currentModalSlideIndex + direction + modalSlidesCount) % modalSlidesCount;
    updateModalCarousel();
}

function setModalCarouselSlide(index) {
    currentModalSlideIndex = index;
    updateModalCarousel();
}

function updateModalCarousel() {
    const track = document.getElementById("modal-carousel-track");
    const dots = document.querySelectorAll(".modal-carousel-dot");
    if (!track) return;

    track.style.transform = `translateX(-${currentModalSlideIndex * 100}%)`;

    dots.forEach((dot, index) => {
        if (index === currentModalSlideIndex) {
            dot.classList.add("active");
        } else {
            dot.classList.remove("active");
        }
    });
}

function closeModal() {
    const overlay = document.querySelector(".modal-overlay");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = ""; // Liberar scroll
}

window.moveModalCarousel = moveModalCarousel;
window.setModalCarouselSlide = setModalCarouselSlide;

window.closeModal = closeModal;
window.openPropertyDetails = openPropertyDetails;

/* ==========================================================================
   Formulário de Contato & Toast
   ========================================================================== */
function initContactForm() {
    const form = document.querySelector(".contact-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = form.querySelector("[name='nome']").value;
        const email = form.querySelector("[name='email']").value;
        const phone = form.querySelector("[name='telefone']").value;
        const message = form.querySelector("[name='mensagem']").value;

        // Simulação de envio para o backend (ou webhook do WordPress Contact Form 7 / WPForms)
        showToast(`Obrigado, ${name}! Sua mensagem foi enviada. Entraremos em contato em breve.`);
        form.reset();
    });
}

function contactAboutProperty(propertyName) {
    closeModal();
    const contactSection = document.getElementById("contact-form-section");
    if (contactSection) {
        contactSection.scrollIntoView();
        
        const messageTextarea = contactSection.querySelector("textarea[name='mensagem']");
        if (messageTextarea) {
            messageTextarea.value = `Olá! Gostaria de receber mais informações sobre o lançamento: "${propertyName}".`;
            messageTextarea.focus();
        }
    }
}

function showToast(message) {
    // Remover toast anterior se existir
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();

    // Criar novo Toast
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--accent);"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);
    
    // Forçar reflow para animar
    setTimeout(() => toast.classList.add("active"), 50);

    // Esconder e deletar
    setTimeout(() => {
        toast.classList.remove("active");
        setTimeout(() => toast.remove(), 300);
    }, 4500);
}

window.contactAboutProperty = contactAboutProperty;

/* ==========================================================================
   Helper para Carrossel de Imóveis
   ========================================================================== */
function initCarousel(gridId, prevBtnId, nextBtnId) {
    const grid = document.getElementById(gridId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);

    if (!grid || !prevBtn || !nextBtn) return;

    const getScrollAmount = () => {
        const firstCard = grid.querySelector('.property-card');
        if (firstCard) {
            return firstCard.offsetWidth + 24; // card width + gap
        }
        return 384;
    };

    prevBtn.addEventListener("click", () => {
        grid.scrollBy({
            left: -getScrollAmount(),
            behavior: "smooth"
        });
    });

    nextBtn.addEventListener("click", () => {
        grid.scrollBy({
            left: getScrollAmount(),
            behavior: "smooth"
        });
    });

    const toggleButtons = () => {
        const isScrollable = grid.scrollWidth > grid.clientWidth;
        if (!isScrollable) {
            prevBtn.style.opacity = "0";
            prevBtn.style.pointerEvents = "none";
            nextBtn.style.opacity = "0";
            nextBtn.style.pointerEvents = "none";
            return;
        }

        const isAtStart = grid.scrollLeft <= 5;
        const isAtEnd = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 5;

        prevBtn.style.opacity = isAtStart ? "0.3" : "1";
        prevBtn.style.pointerEvents = isAtStart ? "none" : "auto";

        nextBtn.style.opacity = isAtEnd ? "0.3" : "1";
        nextBtn.style.pointerEvents = isAtEnd ? "none" : "auto";
    };

    // Atualizar botões no scroll, resize e quando novos cards são injetados/filtrados
    grid.addEventListener("scroll", toggleButtons);
    window.addEventListener("resize", toggleButtons);

    const observer = new MutationObserver(toggleButtons);
    observer.observe(grid, { childList: true });

    setTimeout(toggleButtons, 150);
}
