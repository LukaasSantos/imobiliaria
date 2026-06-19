/**
 * api.js
 * Gerenciamento de dados dos imóveis (Headless WordPress REST API Integration & Mock Fallback)
 * 
 * Para integrar com o WordPress:
 * 1. Ative a flag USE_WP_API = true.
 * 2. Configure a WP_API_URL com o endpoint dos seus posts/custom post types (ex: /wp-json/wp/v2/imovel).
 * 3. Garanta que o mapeamento de campos (mapWordPressProperty) corresponda aos seus Custom Fields (ACF ou REST API).
 */

const USE_WP_API = false; // Mude para true para conectar ao WordPress Real
const WP_API_URL = 'https://seu-site-wordpress.com/wp-json/wp/v2/imovel?_embed';

// Dados de simulação (Mock) idênticos aos que seriam gerados pelo WordPress REST API
const mockProperties = [
    {
        id: 101,
        title: { rendered: "Residencial Cobalt Tower" },
        acf: {
            tipo: "apartamento", // casa, apartamento, cobertura, lote, etc.
            status: "lancamento", // lancamento, obras, pronto
            preco: 850000,
            cidade: "São Paulo",
            bairro: "Itaim Bibi",
            area: 85,
            quartos: 2,
            banheiros: 2,
            vagas: 1,
            destaque: true,
            descricao: "O Cobalt Tower redefine o conceito de morar bem. Localizado no coração do Itaim Bibi, conta com arquitetura autoral, lazer completo no rooftop e automação residencial completa.",
            imagem_destaque: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
            galeria: [
                "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
            ]
        }
    },
    {
        id: 102,
        title: { rendered: "Casa Jardim Imperial" },
        acf: {
            tipo: "casa",
            status: "obras",
            preco: 1950000,
            cidade: "Barueri",
            bairro: "Alphaville",
            area: 320,
            quartos: 4,
            banheiros: 5,
            vagas: 3,
            destaque: true,
            descricao: "Mansão contemporânea com integração de ambientes, piscina com borda infinita, 4 suítes espaçosas e acabamento premium em mármore e madeira de lei.",
            imagem_destaque: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
            galeria: [
                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80",
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80"
            ]
        }
    },
    {
        id: 103,
        title: { rendered: "Cobalt Horizon Penthouse" },
        acf: {
            tipo: "cobertura",
            status: "lancamento",
            preco: 3100000,
            cidade: "Rio de Janeiro",
            bairro: "Ipanema",
            area: 210,
            quartos: 3,
            banheiros: 4,
            vagas: 2,
            destaque: true,
            descricao: "Cobertura duplex linear deslumbrante com vista panorâmica para o mar de Ipanema. Jacuzzi privativa, espaço gourmet e projeto de iluminação assinado.",
            imagem_destaque: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
            galeria: [
                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80"
            ]
        }
    },
    {
        id: 104,
        title: { rendered: "Neo Residence" },
        acf: {
            tipo: "apartamento",
            status: "pronto",
            preco: 620000,
            cidade: "São Paulo",
            bairro: "Pinheiros",
            area: 65,
            quartos: 2,
            banheiros: 1,
            vagas: 1,
            destaque: false,
            descricao: "Apartamento pronto para morar no ponto mais desejado de Pinheiros. Ideal para jovens profissionais, ao lado do metrô e com lazer completo no condomínio.",
            imagem_destaque: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
            galeria: []
        }
    },
    {
        id: 105,
        title: { rendered: "Reserva Graphite Lotes" },
        acf: {
            tipo: "outros",
            status: "lancamento",
            preco: 450000,
            cidade: "Campinas",
            bairro: "Cambuí",
            area: 450,
            quartos: 0,
            banheiros: 0,
            vagas: 0,
            destaque: true,
            descricao: "Lotes residenciais exclusivos em condomínio fechado de alto padrão. Segurança 24h, clube privativo, bosque preservado e fiação subterrânea.",
            imagem_destaque: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
            galeria: []
        }
    },
    {
        id: 106,
        title: { rendered: "Skyline Cobalt Studio" },
        acf: {
            tipo: "apartamento",
            status: "obras",
            preco: 390000,
            cidade: "Curitiba",
            bairro: "Centro",
            area: 38,
            quartos: 1,
            banheiros: 1,
            vagas: 0,
            destaque: false,
            descricao: "Studios inteligentes de alto padrão com serviços integrados no condomínio. Coworking, lavanderia compartilhada, academia profissional e lounge bar no terraço.",
            imagem_destaque: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=80",
            galeria: []
        }
    }
];

/**
 * Mapeia os dados do WordPress REST API para a estrutura utilizada na aplicação
 */
function mapWordPressProperty(wpPost) {
    // Tratamento para caso o WordPress venha com o formato padrão ou se utilize ACF
    return {
        id: wpPost.id,
        title: wpPost.title ? wpPost.title.rendered : 'Sem título',
        tipo: wpPost.acf ? wpPost.acf.tipo : 'apartamento',
        status: wpPost.acf ? wpPost.acf.status : 'lancamento',
        preco: wpPost.acf ? parseFloat(wpPost.acf.preco) : 0,
        cidade: wpPost.acf ? wpPost.acf.cidade : '',
        bairro: wpPost.acf ? wpPost.acf.bairro : '',
        area: wpPost.acf ? parseInt(wpPost.acf.area) : 0,
        quartos: wpPost.acf ? parseInt(wpPost.acf.quartos) : 0,
        banheiros: wpPost.acf ? parseInt(wpPost.acf.banheiros) : 0,
        vagas: wpPost.acf ? parseInt(wpPost.acf.vagas) : 0,
        destaque: wpPost.acf ? !!wpPost.acf.destaque : false,
        descricao: wpPost.acf ? wpPost.acf.descricao : '',
        imagem_destaque: wpPost.acf && wpPost.acf.imagem_destaque ? wpPost.acf.imagem_destaque : 
                         (wpPost._embedded && wpPost._embedded['wp:featuredmedia'] ? wpPost._embedded['wp:featuredmedia'][0].source_url : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'),
        galeria: wpPost.acf && wpPost.acf.galeria ? wpPost.acf.galeria : []
    };
}

/**
 * Busca todos os imóveis da API Headless ou retorna os dados Mockados
 */
async function fetchProperties() {
    if (USE_WP_API) {
        try {
            const response = await fetch(WP_API_URL);
            if (!response.ok) throw new Error("Erro ao buscar dados do WordPress");
            const data = await response.json();
            return data.map(mapWordPressProperty);
        } catch (error) {
            console.error("Falha ao buscar imóveis do CMS, usando dados simulados. Detalhes:", error);
            return mockProperties.map(mapWordPressProperty);
        }
    } else {
        // Simula latência de rede para comportamento realista
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockProperties.map(mapWordPressProperty));
            }, 300);
        });
    }
}
