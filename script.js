class EstoqueApp {
    constructor() {
        this.produtos = [];
        this.produtoEditando = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.carregarProdutos();
    }

    bindEvents() {
        // Form submit
        document.getElementById('produto-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.salvarProduto();
        });

        // Cancelar edição
        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.cancelarEdicao();
        });

        // Busca em tempo real
        document.getElementById('search').addEventListener('input', (e) => {
            this.filtrarProdutos(e.target.value);
        });
    }

    async carregarProdutos() {
        try {
            const response = await fetch('/api/produtos');
            this.produtos = await response.json();
            this.renderProdutos();
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.mostrarMensagem('Erro ao carregar produtos', 'error');
        }
    }

    async salvarProduto() {
        const formData = this.getFormData();
        
        if (!this.validarFormulario(formData)) {
            return;
        }

        try {
            let response;
            if (this.produtoEditando) {
                // Atualizar produto
                response = await fetch(`/api/produtos/${this.produtoEditando}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
            } else {
                // Criar novo produto
                response = await fetch('/api/produtos', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
            }

            if (response.ok) {
                this.mostrarMensagem(
                    this.produtoEditando ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!',
                    'success'
                );
                this.limparFormulario();
                this.carregarProdutos();
            } else {
                throw new Error('Erro ao salvar produto');
            }
        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            this.mostrarMensagem('Erro ao salvar produto', 'error');
        }
    }

    getFormData() {
        return {
            nome: document.getElementById('nome').value,
            descricao: document.getElementById('descricao').value,
            preco: parseFloat(document.getElementById('preco').value),
            quantidade: parseInt(document.getElementById('quantidade').value),
            categoria: document.getElementById('categoria').value
        };
    }

    validarFormulario(data) {
        if (!data.nome.trim()) {
            this.mostrarMensagem('Nome do produto é obrigatório', 'error');
            return false;
        }
        if (data.preco <= 0) {
            this.mostrarMensagem('Preço deve ser maior que zero', 'error');
            return false;
        }
        if (data.quantidade < 0) {
            this.mostrarMensagem('Quantidade não pode ser negativa', 'error');
            return false;
        }
        return true;
    }

    editarProduto(id) {
        const produto = this.produtos.find(p => p.id === id);
        if (!produto) return;

        this.produtoEditando = id;
        
        // Preencher formulário
        document.getElementById('produto-id').value = produto.id;
        document.getElementById('nome').value = produto.nome;
        document.getElementById('descricao').value = produto.descricao || '';
        document.getElementById('preco').value = produto.preco;
        document.getElementById('quantidade').value = produto.quantidade;
        document.getElementById('categoria').value = produto.categoria || '';

        // Atualizar UI
        document.getElementById('form-title').textContent = 'Editar Produto';
        document.getElementById('submit-btn').textContent = 'Atualizar';
        document.getElementById('cancel-btn').style.display = 'inline-block';

        // Scroll para o formulário
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    }

    async excluirProduto(id) {
        if (!confirm('Tem certeza que deseja excluir este produto?')) {
            return;
        }

        try {
            const response = await fetch(`/api/produtos/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.mostrarMensagem('Produto excluído com sucesso!', 'success');
                this.carregarProdutos();
            } else {
                throw new Error('Erro ao excluir produto');
            }
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            this.mostrarMensagem('Erro ao excluir produto', 'error');
        }
    }

    cancelarEdicao() {
        this.produtoEditando = null;
        this.limparFormulario();
        document.getElementById('form-title').textContent = 'Cadastrar Novo Produto';
        document.getElementById('submit-btn').textContent = 'Cadastrar';
        document.getElementById('cancel-btn').style.display = 'none';
    }

    limparFormulario() {
        document.getElementById('produto-form').reset();
        document.getElementById('produto-id').value = '';
    }

    filtrarProdutos(termo) {
        const produtosFiltrados = this.produtos.filter(produto =>
            produto.nome.toLowerCase().includes(termo.toLowerCase()) ||
            produto.descricao.toLowerCase().includes(termo.toLowerCase()) ||
            produto.categoria.toLowerCase().includes(termo.toLowerCase())
        );
        this.renderProdutos(produtosFiltrados);
    }

    renderProdutos(produtos = this.produtos) {
        const container = document.getElementById('produtos-list');
        
        if (produtos.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Nenhum produto encontrado</h3>
                    <p>${this.produtos.length === 0 ? 'Cadastre o primeiro produto usando o formulário ao lado.' : 'Tente ajustar os termos da busca.'}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = produtos.map(produto => `
            <div class="produto-card">
                <div class="produto-header">
                    <h3 class="produto-nome">${this.escapeHtml(produto.nome)}</h3>
                    ${produto.categoria ? `<span class="produto-categoria">${this.escapeHtml(produto.categoria)}</span>` : ''}
                </div>
                
                ${produto.descricao ? `<p class="produto-descricao">${this.escapeHtml(produto.descricao)}</p>` : ''}
                
                <div class="produto-info">
                    <span class="produto-preco">R$ ${produto.preco.toFixed(2)}</span>
                    <span class="produto-quantidade ${this.getClassQuantidade(produto.quantidade)}">
                        ${produto.quantidade} unidades
                    </span>
                </div>
                
                <div class="produto-actions">
                    <button class="btn-editar" onclick="app.editarProduto(${produto.id})">
                        Editar
                    </button>
                    <button class="btn-excluir" onclick="app.excluirProduto(${produto.id})">
                        Excluir
                    </button>
                </div>
                
                <div class="produto-data">
                    Cadastrado em: ${produto.data_cadastro}
                </div>
            </div>
        `).join('');
    }

    getClassQuantidade(quantidade) {
        if (quantidade <= 5) return 'quantidade-critica';
        if (quantidade <= 15) return 'quantidade-baixa';
        return '';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    mostrarMensagem(mensagem, tipo) {
        // Criar elemento de mensagem
        const mensagemEl = document.createElement('div');
        mensagemEl.textContent = mensagem;
        mensagemEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 5px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            transition: all 0.3s;
            ${tipo === 'success' ? 'background: #2ecc71;' : 'background: #e74c3c;'}
        `;

        document.body.appendChild(mensagemEl);

        // Remover após 3 segundos
        setTimeout(() => {
            mensagemEl.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(mensagemEl);
            }, 300);
        }, 3000);
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.app = new EstoqueApp();
});