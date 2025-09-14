// --- Dados iniciais ---
const refeicoes = [
  { hora: "04:30", nome: "Pré-treino 🍌", alimentos: "Banana 80g, ½ dose Hipercalórico, Creatina 5g" },
  { hora: "06:30", nome: "Pós-treino 🥤", alimentos: "Whey 30g, 1 dose Hipercalórico, 2 fatias pão integral 60g, 2 ovos 100g" },
  { hora: "09:30", nome: "Lanche manhã 🍎", alimentos: "Maçã 120g, Castanhas 10g, Creatina 5g" },
  { hora: "12:00", nome: "Almoço 🍗", alimentos: "Arroz integral 100g, Feijão 100g, Batata-doce 100g, Frango 150g, Salada + azeite 10g" },
  { hora: "15:30", nome: "Lanche tarde 🥪", alimentos: "Sanduíche integral (60g pão + frango 80g), Banana 80g, Creatina 5g" },
  { hora: "19:00", nome: "Jantar 🥗", alimentos: "Arroz integral 80g, Feijão 80g, Carne/Peixe 150g, Salada + azeite 10g" },
  { hora: "21:30", nome: "Ceia 🥛", alimentos: "Iogurte natural 170g, Castanhas 10g, Creatina 5g" }
];

let historico = JSON.parse(localStorage.getItem("historico")) || [];

// --- Renderizar refeições ---
function renderRefeicoes() {
  const container = document.getElementById("lista-refeicoes");
  container.innerHTML = "";
  refeicoes.forEach((r, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${r.hora} - ${r.nome}</h3>
      <p>${r.alimentos}</p>
      <button onclick="marcarRefeicao(${i}, true)">Consumido ✅</button>
      <button onclick="marcarRefeicao(${i}, false)">Não consumido ❌</button>
    `;
    container.appendChild(card);
  });
}
renderRefeicoes();

// --- Marcar refeição ---
function marcarRefeicao(index, consumido) {
  const data = document.getElementById("data").value;
  if (!data) { alert("Selecione a data!"); return; }
  
  let dia = historico.find(d => d.data === data);
  if (!dia) {
    dia = { data, peso: null, refeicoes: Array(refeicoes.length).fill(null), adesao: 0 };
    historico.push(dia);
  }
  dia.refeicoes[index] = consumido;
  calcularResumo(dia);
  salvar();
}

// --- Salvar peso ---
function salvarPeso() {
  const data = document.getElementById("data").value;
  const peso = parseFloat(document.getElementById("peso").value);
  if (!data || !peso) { alert("Preencha data e peso"); return; }

  let dia = historico.find(d => d.data === data);
  if (!dia) {
    dia = { data, peso, refeicoes: Array(refeicoes.length).fill(null), adesao: 0 };
    historico.push(dia);
  } else {
    dia.peso = peso;
  }
  salvar();
  atualizarGrafico();
}

// --- Calcular resumo diário ---
function calcularResumo(dia) {
  const total = dia.refeicoes.length;
  const feitas = dia.refeicoes.filter(r => r === true).length;
  const porcentagem = Math.round((feitas / total) * 100);
  dia.adesao = porcentagem;

  let msg = "";
  if (porcentagem === 100) msg = `100% ✅ Parabéns! 🏆`;
  else if (porcentagem >= 70) msg = `${porcentagem}% Quase lá, mantenha o foco 💪`;
  else msg = `${porcentagem}% 🚨 Vamos focar mais amanhã`;

  document.getElementById("resumo-dia").innerText = msg;
  salvar();
  renderHistorico();
  atualizarMediaSemanal();
}

// --- Render histórico ---
function renderHistorico() {
  const lista = document.getElementById("lista-historico");
  lista.innerHTML = "";
  historico.forEach(d => {
    const li = document.createElement("li");
    li.innerText = `${d.data} - Peso: ${d.peso || "-"}kg - Adesão: ${d.adesao}%`;
    lista.appendChild(li);
  });
}

// --- Média semanal ---
function atualizarMediaSemanal() {
  const ultimos7 = historico.slice(-7);
  if (ultimos7.length === 0) return;
  const media = Math.round(ultimos7.reduce((acc, d) => acc + (d.adesao || 0), 0) / ultimos7.length);
  document.getElementById("media-semanal").innerText = `📈 Média semanal de adesão: ${media}%`;
}

// --- Gráfico de peso ---
let grafico;
function atualizarGrafico() {
  const ctx = document.getElementById("graficoPeso").getContext("2d");
  const datas = historico.map(d => d.data);
  const pesos = historico.map(d => d.peso);
  if (grafico) grafico.destroy();
  grafico = new Chart(ctx, {
    type: "line",
    data: { labels: datas, datasets: [{ label: "Peso (kg)", data: pesos, borderColor: "#d4af37", fill: false }] }
  });
}

// --- Exportar/Importar/Limpar ---
function salvar() { localStorage.setItem("historico", JSON.stringify(historico)); }
function exportarJSON() {
  const blob = new Blob([JSON.stringify(historico)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "historico.json";
  a.click();
}
function importarJSON() { alert("Importar JSON deve ser feito via input file (não implementado aqui)."); }
function limparDados() { if (confirm("Apagar histórico?")) { historico = []; salvar(); renderHistorico(); atualizarGrafico(); } }