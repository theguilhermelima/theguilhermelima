/**
 * API para coletar projetos do portfólio no GitHub
 * Filtra projetos por tópicos: "data-engineering" e "data-science"
 */

const GITHUB_USERNAME = 'theguilhermelima';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos`;
const PORTFOLIO_CACHE_KEY = 'guilherme-lima-portfolio-cache';
const PORTFOLIO_CACHE_TTL = 60 * 60 * 1000;
let portfolioRequest = null;

function getCachedRepositories() {
    try {
        const cached = JSON.parse(localStorage.getItem(PORTFOLIO_CACHE_KEY));
        return cached && Array.isArray(cached.repositories) ? cached : null;
    } catch {
        return null;
    }
}

function cacheRepositories(repositories) {
    try {
        localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify({
            repositories,
            cachedAt: Date.now()
        }));
    } catch {
        // O portfólio continua funcionando sem cache persistente.
    }
}

/**
 * Busca todos os repositórios do usuário no GitHub
 * @returns {Promise<Array>} Lista de repositórios
 */
async function fetchAllRepositories() {
    const cached = getCachedRepositories();
    if (cached && Date.now() - cached.cachedAt < PORTFOLIO_CACHE_TTL) {
        return cached.repositories;
    }

    try {
        const response = await fetch(GITHUB_API_URL, {
            headers: {
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!response.ok) {
            if (cached) {
                return cached.repositories;
            }
            throw new Error(`Erro ao buscar repositórios: ${response.status}`);
        }

        const repos = await response.json();
        cacheRepositories(repos);
        return repos;
    } catch (error) {
        console.error('Erro ao buscar repositórios:', error);
        if (cached) {
            return cached.repositories;
        }
        return [];
    }
}

/**
 * Filtra projetos por tópico específico
 * @param {Array} repositories - Lista de repositórios
 * @param {string} topic - Tópico para filtrar
 * @returns {Array} Repositórios filtrados
 */
function filterByTopic(repositories, topic) {
    return repositories.filter(repo =>
        repo.topics && repo.topics.includes(topic.toLowerCase())
    );
}

/**
 * Formata os dados do repositório para o portfólio
 * @param {Object} repo - Dados do repositório
 * @returns {Object} Dados formatados
 */
function formatRepository(repo) {
    return {
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description || 'Sem descrição',
        url: repo.html_url,
        homepage: repo.homepage,
        topics: repo.topics || [],
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        watchers: repo.watchers_count,
        createdAt: repo.created_at,
        updatedAt: repo.updated_at,
        isPrivate: repo.private,
        isFork: repo.fork
    };
}

/**
 * Obtém todos os projetos organizados por categoria
 * @returns {Promise<Object>} Projetos organizados
 */
async function getPortfolio() {
    if (portfolioRequest) {
        return portfolioRequest;
    }

    portfolioRequest = (async () => {
        try {
            const allRepos = await fetchAllRepositories();

            if (allRepos.length === 0) {
                return {
                    all: [],
                    dataEngineering: [],
                    dataScience: [],
                    total: 0,
                    stats: {
                        totalRepos: 0,
                        dataEngineeringCount: 0,
                        dataScienceCount: 0,
                        languages: [],
                        totalStars: 0
                    }
                };
            }

        // Filtra projetos excluindo forks (opcional)
        const ownRepos = allRepos.filter(repo => !repo.fork);

        // Filtra por tópicos
        const dataEngineeringRepos = filterByTopic(ownRepos, 'data-engineering');
        const dataScienceRepos = filterByTopic(ownRepos, 'data-science');

        // Formata os dados
        const portfolio = {
            all: ownRepos.map(formatRepository),
            dataEngineering: dataEngineeringRepos.map(formatRepository),
            dataScience: dataScienceRepos.map(formatRepository),
            total: ownRepos.length,
            stats: {
                totalRepos: ownRepos.length,
                dataEngineeringCount: dataEngineeringRepos.length,
                dataScienceCount: dataScienceRepos.length,
                languages: getLanguageStats(ownRepos),
                totalStars: ownRepos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
            }
        };

        return portfolio;
        } catch (error) {
        console.error('❌ Erro ao obter portfólio:', error);
        return {
            all: [],
            dataEngineering: [],
            dataScience: [],
            total: 0,
            stats: {
                totalRepos: 0,
                dataEngineeringCount: 0,
                dataScienceCount: 0,
                languages: [],
                totalStars: 0
            },
            error: error.message
        };
        }
    })();

    return portfolioRequest;
}

/**
 * Obtém estatísticas de linguagens usadas
 * @param {Array} repositories - Lista de repositórios
 * @returns {Object} Estatísticas de linguagens
 */
function getLanguageStats(repositories) {
    const languageCount = {};

    repositories.forEach(repo => {
        if (repo.language) {
            languageCount[repo.language] = (languageCount[repo.language] || 0) + 1;
        }
    });

    return Object.entries(languageCount)
        .map(([language, count]) => ({ language, count }))
        .sort((a, b) => b.count - a.count);
}

/**
 * Busca projetos de engenharia de dados
 * @returns {Promise<Array>} Projetos de engenharia de dados
 */
async function getDataEngineeringProjects() {
    const portfolio = await getPortfolio();
    return portfolio.dataEngineering;
}

/**
 * Busca projetos de ciência de dados
 * @returns {Promise<Array>} Projetos de ciência de dados
 */
async function getDataScienceProjects() {
    const portfolio = await getPortfolio();
    return portfolio.dataScience;
}

/**
 * Busca todos os projetos
 * @returns {Promise<Array>} Todos os projetos
 */
async function getAllProjects() {
    const portfolio = await getPortfolio();
    return portfolio.all;
}

// Exporta as funções para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getPortfolio,
        getAllProjects,
        getDataEngineeringProjects,
        getDataScienceProjects,
        filterByTopic
    };
}
