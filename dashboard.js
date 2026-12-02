const token = sessionStorage.getItem('san-jwt');
const apiBase = document.querySelector('meta[name="api-base-url"]')?.content.trim()
    || (['5500', '5501', '5502'].includes(window.location.port) ? 'http://localhost:3000' : '');
let grafico;

function definirMensagem(texto) { document.getElementById('mensagem').textContent = texto; }
function numero(valor) { return new Intl.NumberFormat('pt-BR').format(valor || 0); }
function renderizar(dados) {
    document.getElementById('totalTokens').textContent = numero(dados.totalTokens);
    document.getElementById('respostasIA').textContent = numero(dados.respostasIA);
    document.getElementById('totalMensagens').textContent = numero(dados.totalMensagens);
    document.getElementById('totalUsuarios').textContent = numero(dados.totalUsuarios);
    const pontos = dados.porDia || [];
    grafico?.destroy();
    grafico = new Chart(document.getElementById('graficoTokens'), { type:'bar', data:{ labels:pontos.map((p) => p._id), datasets:[{ label:'Tokens', data:pontos.map((p) => p.tokens), backgroundColor:'#00e09a', borderRadius:6 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#9a9a9a'},grid:{display:false}},y:{beginAtZero:true,ticks:{color:'#9a9a9a'},grid:{color:'#303030'}}} } });
}
async function carregar() {
    if (!token) return definirMensagem('Entre na sala com uma conta de administrador para ver os dados.');
    definirMensagem('Carregando telemetria...');
    try {
        const resposta = await fetch(`${apiBase}/api/analytics/tokens`, { headers:{ Authorization:`Bearer ${token}` } });
        const corpo = await resposta.text();
        let dados;
        try { dados = corpo ? JSON.parse(corpo) : {}; } catch (_erro) {
            throw new Error('A API não respondeu em JSON. Abra o projeto em http://localhost:3000 ou configure a URL da API.');
        }
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível carregar o painel.');
        renderizar(dados);
        definirMensagem(dados.modo === 'memoria'
            ? 'MongoDB está indisponível: exibindo dados temporários desta execução.'
            : 'Dados atualizados. O gráfico acompanha novos gastos em tempo real.');
    } catch (erro) { definirMensagem(erro.message); }
}
document.getElementById('atualizar').addEventListener('click', carregar);
if (token && window.io) { const socket = window.io(apiBase || window.location.origin,{auth:{token}}); socket.on('novoGastoDeToken', carregar); }
carregar();
