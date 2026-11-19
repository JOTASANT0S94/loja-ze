require('dotenv').config({ quiet: true });

const DATABASE_URL = process.env.DATABASE_URL;

// Verifica logo no início se a variável de ambiente foi carregada
if (!DATABASE_URL) {
    console.error("ERRO CRÍTICO: A variável DATABASE_URL não está definida no arquivo .env");
}

const host = new URL(DATABASE_URL).host;
const neonHttpEndPoint = `https://${host}/sql`;

async function executarQueryNeon(querySQL, parametros = []) {
    try {
        const resposta = await fetch(neonHttpEndPoint, {
            method: 'POST',
            headers: {
                'Neon-Connection-String': DATABASE_URL, // Corrigido: 'Connection' com 'n'
                'Content-Type': 'application/json'       // Corrigido: 'application' com dois 'p's
            },
            body: JSON.stringify({
                query: querySQL,
                params: parametros
            })
        });

        if (!resposta.ok) {
            const erroTexto = await resposta.text();
            throw new Error(`Erro HTTP ${resposta.status} (${resposta.statusText}): ${erroTexto}`);
        }

        const dados = await resposta.json();
        return dados.rows;

    } catch (error) {
        // Mostra a mensagem detalhada no terminal do servidor
        console.error("❌ Falha ao se comunicar com o banco de dados Neon:");
        console.error("Detalhe do erro:", error.message);
        
        // Se houver detalhes extras de rede (ex: sem internet, DNS inválido), exibe também:
        if (error.cause) {
            console.error("Causa raiz:", error.cause);
        }

        // Relança o erro para que a rota (/api/categorias) saiba que houve falha
        // e possa responder adequadamente ao frontend em vez de receber apenas 'null'
        throw error; 
    }
}

module.exports = { executarQueryNeon };