// Este arquivo roda no Navegador (cliente)
// Ele não fala com o NEON: Chama as rotas /api do nosso server

const lista = document.getElementById('ListaCategorias');
const formulario = document.getElementById('form-categoria');
const campoDescricao = document.getElementById('descricao');
const mensagem = document.getElementById('mensagem');

let categoriasGlobais = []; // Guarda os dados em memória para re-renderizar
let idEmEdicao = null;

async function carregarCategorias() {
    try {
        const resposta = await fetch('/api/categoria');

        if (!resposta.ok) {
            const erroTexto = await resposta.text();
            throw new Error(`Erro ${resposta.status}: ${erroTexto}`);
        }

        categoriasGlobais = await resposta.json();
        renderizarLista(categoriasGlobais);

    } catch (error) {
        console.error("Detalhe completo do erro:", error);
        mostrarMensagem(`Erro: ${error.message}`, 'erro');
    }
} 

function renderizarLista(categorias) {
    if (!lista) {
        console.error("O elemento da lista não foi encontrado no DOM!");
        return;
    }

    lista.innerHTML = '';
    
    if (!categorias || categorias.length === 0) {
        lista.innerHTML = '<li class="lista-vazia">Nenhuma categoria cadastrada</li>';
        return;
    }

    for (const categoria of categorias) {
        const editando = (idEmEdicao !== null && categoria.id_categoria === idEmEdicao);

        lista.appendChild(
            editando ? criarItemEdicao(categoria) : criarItemVisualizacao(categoria)
        );
    }
}

function criarItemVisualizacao(categoria) {
    const item = document.createElement('li');
    item.className = 'categoria-item';

    const info = document.createElement('span');
    info.className = 'categoria-info';
    info.innerHTML = `<span class="categoria-id">#${categoria.id_categoria}</span> ${categoria.descricao}`;

    const btnEditar = document.createElement('button');
    btnEditar.textContent = 'Editar';
    btnEditar.className = 'btn btn-editar';
    btnEditar.addEventListener('click', () => {
        idEmEdicao = categoria.id_categoria;
        renderizarLista(categoriasGlobais);
    });

    const btnExcluir = document.createElement('button');
    btnExcluir.textContent = 'Excluir';
    btnExcluir.className = 'btn btn-excluir';
    btnExcluir.addEventListener('click', () => {
        excluirCategoria(categoria);
    });

    const acoes = document.createElement('div');
    acoes.className = 'categoria-acoes';

    acoes.append(btnEditar, btnExcluir);
    item.append(info, acoes);
    return item;
}

// Função de exclusão no front-end (usando a crase correta e a barra '/')
async function excluirCategoria(categoria) {
    const confirmou = confirm(`Tem certeza que deseja excluir a categoria "${categoria.descricao}"?`);
    if (!confirmou) return;

    try {
        const resposta = await fetch(`/api/categoria/${categoria.id_categoria}`, {
            method: 'DELETE'
        });

        if (!resposta.ok) {
            const erroTexto = await resposta.text();
            throw new Error(`Erro ${resposta.status}: ${erroTexto}`);
        }

        mostrarMensagem(`Categoria "${categoria.descricao}" excluída com sucesso!`);
        carregarCategorias();

    } catch (error) {
        console.error("Erro ao excluir:", error);
        mostrarMensagem(`Erro ao excluir: ${error.message}`, 'erro');
    }
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    try {
        const resposta = await fetch('/api/categoria', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ descricao: campoDescricao.value })
        });

        const dados = await resposta.json();

        if (resposta.ok) {
            mostrarMensagem(`Categoria "${dados.descricao || campoDescricao.value}" cadastrada!`);
            campoDescricao.value = '';
            carregarCategorias();
        } else {
            mostrarMensagem(`Erro ${dados.erro || 'ao cadastrar'}`, 'erro');
        }
    } catch (error) {
        console.error("Erro no cadastro:", error);
        mostrarMensagem(`Erro ao cadastrar: ${error.message}`, 'erro');
    }
});

function criarItemEdicao(categoria) {
    const item = document.createElement('li');
    item.className = 'categoria-item categoria-item-edicao';

    const input = document.createElement('input');
    input.type = 'text';
    input.value = categoria.descricao;
    input.className = 'input-edicao';

    const btnSalvar = document.createElement('button');
    btnSalvar.textContent = 'Salvar';
    btnSalvar.className = 'btn btn-salvar';
    btnSalvar.addEventListener('click', () => salvarEdicao(categoria, input.value));

    const btnCancelar = document.createElement('button');
    btnCancelar.textContent = 'Cancelar';
    btnCancelar.className = 'btn btn-cancelar';
    btnCancelar.addEventListener('click', () => {
        idEmEdicao = null;
        renderizarLista(categoriasGlobais);
    });

    const acoes = document.createElement('div');
    acoes.className = 'categorias-acoes';
    acoes.append(btnSalvar, btnCancelar);
    item.append(input, acoes);
    input.focus();
    return item;
}

async function salvarEdicao(categoria, novaDescricao) {
    try {
        const resposta = await fetch(`/api/categoria/${categoria.id_categoria}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ descricao: novaDescricao })
        });

        if (!resposta.ok) throw new Error("Erro ao atualizar categoria");

        idEmEdicao = null;
        mostrarMensagem("Categoria atualizada com sucesso!");
        carregarCategorias();
    } catch (error) {
        mostrarMensagem(error.message, 'erro');
    }
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    mensagem.textContent = texto;
    mensagem.className = `mensagem mensagem-${tipo}`;
}

// Inicialização: carrega as categorias assim que abre a página
carregarCategorias();