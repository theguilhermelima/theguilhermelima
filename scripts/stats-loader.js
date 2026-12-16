// Carrega as estatísticas dos projetos do GitHub
async function loadProjectStats() {
    try {
        const portfolio = await getPortfolio();

        // Atualiza os valores na página
        const dataEngineeringElement = document.getElementById('data-engineering-count');
        const dataScienceElement = document.getElementById('data-science-count');

        if (dataEngineeringElement) dataEngineeringElement.textContent = portfolio.stats.dataEngineeringCount;
        if (dataScienceElement) dataScienceElement.textContent = portfolio.stats.dataScienceCount;

    } catch (error) {
        console.error('❌ Erro ao carregar estatísticas:', error);

        // Em caso de erro, mantém valores padrão
        const dataEngineeringElement = document.getElementById('data-engineering-count');
        const dataScienceElement = document.getElementById('data-science-count');
        if (dataEngineeringElement) dataEngineeringElement.textContent = '-';
        if (dataScienceElement) dataScienceElement.textContent = '-';
    }
}

// Carrega as estatísticas quando a página carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadProjectStats);
} else {
    loadProjectStats();
}
