//este arquivo croda no Navegador (cliente)
//ele não fala com o NEON: Chama as rotas /api do nosso server



const lista = document.getElementById('ListaCategorias');
const formulario = document.getElementById('form-categoria');
const campoDescricao = document.getElementById('descricao');
const mensagem = document.getElementById('mensagem');

let categorias = []
let itemEmEdicao = null

async function carregarCategorias() {


   try {
    // 1. Verifique se no seu backend a rota está no plural (/api/categorias)
    const resposta = await fetch('/api/categoria');

    // 2. Verifica se houve erro HTTP antes de tentar converter para JSON
    if (!resposta.ok) {
        const erroTexto = await resposta.text(); // Lê como texto para evitar erro de parse JSON
        throw new Error(`Erro ${resposta.status}: ${erroTexto}`);
    }

    const categorias = await resposta.json();

    // 3. Usa o nome correto da variável criada acima
    renderizarLista(categorias);

} catch (error) {
    console.error("Detalhe completo do erro:", error);
    mensagem.textContent = `Erro: ${error.message}`;
}
} 


function renderizarLista(categorias) {
    // Garante que o elemento 'lista' existe no HTML antes de tentar mexer nele
    if (!lista) {
        console.error("O elemento da lista não foi encontrado no DOM!");
        return;
    }

    lista.innerHTML = '';
console.log('categorias', categorias)
    // Garante que 'categorias' é um array válido para evitar erros se vier null/undefined
    if (!categorias.length === 0) {
        lista.innerHTML = '<li class="lista-vazia">Nenhuma categoria cadastrada</li>';
        return;
    }

    for (const categoria of categorias) {
        // Certifique-se de que a variável 'idEmEdicao' existe no seu escopo
        const editando = (typeof idEmEdicao !== 'undefined' && categoria.id_categoria === idEmEdicao);

        lista.appendChild(
            editando ? criarItemEdicao(categoria) : criarItemVisualizacao(categoria)
        );
    }
}


function criarItemVisualizacao(categoria){
    const item = document.createElement('li')
    item.className='categoria-item'

    const info = document.createElement('span')
    info.className='categoria-info'
    info.innerHTML = `<span class="categoria-id>"#${categoria.descricao}</span> ${categoria.descricao}`

    const btnEditar = document.createElement('button')
    btnEditar.textContent='Editar'
    btnEditar.className='btn btn-editar'
    btnEditar.addEventListener('click',()=>{
        idEmEdicao= categoria.id_categoria
        renderizarLista
    })

    const btnExcluir = document.createElement('button')
    btnExcluir.textContent='Excluir'
    btnExcluir.className='btn btn-excluir'
    btnExcluir.addEventListener('click',()=>{
    excluirCategoria(categoria)
    })

    const acoes = document.createElement('div')
    acoes.className='categoria-acoes'

    acoes.append(btnEditar,btnExcluir)
    item.append(info,acoes)
    return item
}
async function excluirCategoria(categoria) {
    // 1. Pede confirmação antes de apagar
    const confirmou = confirm(`Tem certeza que deseja excluir a categoria "${categoria.descricao}"?`);
    if (!confirmou) return;

    try {
        // 2. Faz a requisição DELETE enviando o ID na URL
        // ATENÇÃO: Verifique no seu back-end se a rota é /api/categoria/ ou /api/categorias/
        const resposta = await fetch(`/api/categoria${categoria.id_categoria}`, {
            method: 'DELETE'
        });

        // 3. Verifica se o servidor deu algum erro
        if (!resposta.ok) {
            const erroTexto = await resposta.text();
            throw new Error(`Erro ${resposta.status}: ${erroTexto}`);
        }

        // 4. Mostra aviso e atualiza a lista na tela
        mostrarMensagem(`Categoria "${categoria.descricao}" excluída com sucesso!`);
        carregarCategorias();

    } catch (error) {
        console.error("Erro ao excluir:", error);
        mostrarMensagem(`Erro ao excluir: ${error.message}`, 'erro');
    }
}

function montarLista(dados)
{
    lista.innerHTML = '<li>carregando........</li>';
    if (dados.length === 0)
    {
        lista.innerHTML = '<li>Nenhuma categoria cadastrada......'
        return
    }
    lista.innerHTML = ''
    for(const categoria of dados){
        const item = document.createElement('li')
        item.textContent = `${categoria.id_categoria} - ${categoria.descricao}`
        lista.appendChild(item)
    }
}


formulario.addEventListener('submit', async(evento) => {
    evento.preventDefault();

    const resposta = await fetch('/api/categoria', {
        method: 'POST',
        headers: {'Content-Type': 'Aplication/json'},
        body: JSON.stringify({descricao: campoDescricao.value})
    })
    const dados = await resposta.json()

    if (resposta.ok){
        mostrarMensagem(`Categoria "${dados.descricao} cadastrada!"`)
        campoDescricao.value = ''
        carregarCategorias()
    }
    else{
        mostrarMensagem(`Erro ${dados.erro}`, 'erro')
    }

})

function criarItemEdicao(categoria){

    const item = document.createElement('li')

    item.className = 'categoria-item categoria-item-edicao'

    const input = document.createElement('input')

    input.type = 'text'
    input.value = categoria.descricao
    input.className = 'input-edicao'

    const btnSalvar = document.createElement('button')
    btnSalvar.textContent = 'Salvar'
    btnSalvar.className = 'btn btn-salvar'
    btnSalvar.addEventListener('click',() => salvarEdicao(categoria,input.value))

async function excluirCategoria(categoria) {
    // 1. Pede confirmação antes de apagar
    const confirmou = confirm(`Tem certeza que deseja excluir a categoria "${categoria.descricao}"?`);
    if (!confirmou) return;

    try {
        // 2. Faz a requisição DELETE enviando o ID na URL
        // ATENÇÃO: Verifique no seu back-end se a rota é /api/categoria/ ou /api/categorias/
        const resposta = await fetch(`/api/categoria/${categoria.id_categoria}`, {
            method: 'DELETE'
        });

        // 3. Verifica se o servidor deu algum erro
        if (!resposta.ok) {
            const erroTexto = await resposta.text();
            throw new Error(`Erro ${resposta.status}: ${erroTexto}`);
        }

        // 4. Mostra aviso e atualiza a lista na tela
        mostrarMensagem(`Categoria "${categoria.descricao}" excluída com sucesso!`);
        carregarCategorias();

    } catch (error) {
        console.error("Erro ao excluir:", error);
        mostrarMensagem(`Erro ao excluir: ${error.message}`, 'erro');
    }
}
    

    const btnCancelar = document.createElement('button')
    btnCancelar.textContent = 'Cancelar'
    btnCancelar.className = 'btn btn-scancelar'
    btnCancelar.addEventListener('click',() => {
        idEmEdicao = null
        renderizarLista()
    })

    const acoes = document.createElement('div')
    acoes.className = 'categorias-acoes'
    acoes.append(btnSalvar,btnCancelar)
    item.append(input,acoes)
    input.focus()
    return item

}


function mostrarMensagem(texto, tipo = 'sucesso'){
mensagem.textContent = texto
mensagem.className = `mensagem mensagem -${tipo}`
}


carregarCategorias();