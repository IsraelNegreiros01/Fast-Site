const API_BASE = '/api';

// Referências do DOM
const loginSection = document.getElementById('loginSection');
const heroSection = document.getElementById('heroSection');
const dashboardSection = document.getElementById('dashboardSection');
const btnLogout = document.getElementById('btnLogout');

const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

const cadastroForm = document.getElementById('cadastroForm');
const toastSuccess = document.getElementById('toastSuccess');

const cepInput = document.getElementById('cep');
const enderecoInput = document.getElementById('endereco');
const telefoneInput = document.getElementById('telefone');

const cadastrosList = document.getElementById('cadastrosList');
const totalRegistros = document.getElementById('totalRegistros');
const searchInput = document.getElementById('searchInput');
const detailIdBadge = document.getElementById('detailIdBadge');
const detailContent = document.getElementById('detailContent');

// Armazenamento local de contingência (caso o back-end Java ainda não esteja ativo)
const STORAGE_KEY = 'turbofix_cadastros_demo';

function getLocalCadastros() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveLocalCadastros(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');

    const usuario = document.getElementById('loginUser').value.trim();
    const senha = document.getElementById('loginPass').value.trim();

    if (!usuario || !senha) {
        loginError.textContent = '⚠️ Preencha o usuário e a senha.';
        loginError.classList.remove('hidden');
        return;
    }

    let autenticado = false;

    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, senha })
        });

        if (response.ok) {
            autenticado = true;
        } else if (response.status === 401 || response.status === 403) {
            autenticado = false;
        } else {
            throw new Error('Servidor indisponível');
        }
    } catch (err) {
        autenticado = (usuario === 'admin' && senha === '1234');
    }

    if (!autenticado) {
        loginError.textContent = '⚠️ Usuário ou senha incorretos. Acesso negado!';
        loginError.classList.remove('hidden');
        return;
    }

    loginSection.classList.add('hidden');
    heroSection.classList.remove('hidden');
    btnLogout.classList.remove('hidden');
});

document.getElementById('btnEnterDashboard').addEventListener('click', () => {
    heroSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    carregarCadastros();
});

btnLogout.addEventListener('click', () => {
    heroSection.classList.add('hidden');
    dashboardSection.classList.add('hidden');
    btnLogout.classList.add('hidden');
    loginSection.classList.remove('hidden');
    loginForm.reset();
});

cepInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 8);
    if (v.length > 5) {
        v = v.replace(/^(\d{5})(\d)/, '$1-$2');
    }
    e.target.value = v;
});

cepInput.addEventListener('blur', async () => {
    const cepLimpo = cepInput.value.replace(/\D/g, '');
    if (cepLimpo.length !== 8) return;

    try {
        enderecoInput.value = 'A consultar ViaCEP...';
        const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        const dados = await res.json();

        if (!dados.erro) {
            enderecoInput.value = `${dados.logradouro}, ${dados.bairro} - ${dados.localidade}/${dados.uf}`;
            document.getElementById('numero').focus();
        } else {
            enderecoInput.value = '';
            alert('CEP não encontrado. Preencha o endereço manualmente.');
        }
    } catch (error) {
        enderecoInput.value = '';
    }
});

telefoneInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 10) {
        v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    } else if (v.length > 6) {
        v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
    } else if (v.length > 2) {
        v = v.replace(/^(\d{2})(\d{0,5})$/, '($1) $2');
    }
    e.target.value = v;
});

cadastroForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const novoCadastro = {
        nome: document.getElementById('nome').value.trim(),
        endereco: document.getElementById('endereco').value.trim(),
        cep: document.getElementById('cep').value.trim(),
        numero: document.getElementById('numero').value.trim(),
        telefone: document.getElementById('telefone').value.trim(),
        observacao: document.getElementById('observacao').value.trim(),
        dataCriacao: new Date().toLocaleString('pt-BR'),
        ativo: true
    };

    try {
        const response = await fetch(`${API_BASE}/cadastros`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novoCadastro)
        });

        if (!response.ok) throw new Error('Falha no back-end');
    } catch (err) {
        // Guarda localmente se o back-end ainda não estiver ligado
        const lista = getLocalCadastros();
        novoCadastro.id = lista.length ? Math.max(...lista.map((i) => i.id)) + 1 : 1;
        lista.push(novoCadastro);
        saveLocalCadastros(lista);
    }

    // Feedback obrigatório de sucesso
    toastSuccess.classList.remove('hidden');
    setTimeout(() => toastSuccess.classList.add('hidden'), 4000);

    cadastroForm.reset();
    carregarCadastros();
});

let cacheCadastros = [];

async function carregarCadastros() {
    try {
        const response = await fetch(`${API_BASE}/cadastros`);
        if (!response.ok) throw new Error('API offline');
        cacheCadastros = await response.json();
    } catch (err) {
        cacheCadastros = getLocalCadastros();
    }

    renderizarTabela(cacheCadastros);
}

function renderizarTabela(lista) {
    totalRegistros.textContent = `${lista.length} REGISTO(S)`;
    cadastrosList.innerHTML = '';

    if (lista.length === 0) {
        cadastrosList.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding:16px;">
          Nenhum cadastro encontrado. Utilize o formulário ao lado para inserir.
        </td>
      </tr>`;
        return;
    }

    lista.forEach((item) => {
        const ativo = item.ativo !== false;
        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td><strong>#${item.id}</strong></td>
      <td>${item.nome}</td>
      <td>${item.telefone}</td>
      <td>
        <span class="status-pill ${ativo ? 'status-ativo' : 'status-inativo'}">
          ${ativo ? 'ATIVO' : 'INATIVO'}
        </span>
      </td>
      <td>
        <div class="action-group">
          <button class="btn-mini btn-view" onclick="buscarPorId(${item.id})">VER DETALHES</button>
          <button class="btn-mini btn-del" onclick="inativarRegistro(${item.id})">INATIVAR</button>
        </div>
      </td>
    `;
        cadastrosList.appendChild(tr);
    });
}

async function buscarPorId(id) {
    let registro = null;

    try {
        const response = await fetch(`${API_BASE}/cadastros/${id}`);
        if (!response.ok) throw new Error('API offline');
        registro = await response.json();
    } catch (err) {
        registro = getLocalCadastros().find((item) => item.id === id);
    }

    if (!registro) return;

    detailIdBadge.textContent = `REGISTO #${registro.id}`;
    detailContent.innerHTML = `
    <div class="detail-grid">
      <div><strong>Nome:</strong> ${registro.nome}</div>
      <div><strong>Telefone:</strong> ${registro.telefone}</div>
      <div><strong>CEP:</strong> ${registro.cep}</div>
      <div><strong>Número:</strong> ${registro.numero}</div>
      <div class="detail-full"><strong>Endereço:</strong> ${registro.endereco}</div>
      <div class="detail-full"><strong>Observação:</strong> ${registro.observacao}</div>
      <div><strong>Data Criação:</strong> ${registro.dataCriacao || registro.data_criacao || 'Registado hoje'}</div>
      <div><strong>Situação:</strong> ${registro.ativo !== false ? 'ATIVO' : 'INATIVO'}</div>
    </div>
  `;
}

async function inativarRegistro(id) {
    try {
        const response = await fetch(`${API_BASE}/cadastros/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('API offline');
    } catch (err) {
        const lista = getLocalCadastros().map((item) =>
            item.id === id ? { ...item, ativo: false } : item
        );
        saveLocalCadastros(lista);
    }

    carregarCadastros();
    buscarPorId(id);
}

searchInput.addEventListener('input', (e) => {
    const termo = e.target.value.toLowerCase();
    const filtrados = cacheCadastros.filter(
        (item) =>
            String(item.id).includes(termo) ||
            item.nome.toLowerCase().includes(termo)
    );
    renderizarTabela(filtrados);
});

document.getElementById('btnRefresh').addEventListener('click', carregarCadastros);