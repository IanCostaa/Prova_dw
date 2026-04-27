google.charts.load('current', { packages: ['corechart'] });
google.charts.setOnLoadCallback(render);


document.addEventListener("DOMContentLoaded", () => {
    data.min = new Date().toISOString().split("T")[0];
});

let atividades = JSON.parse(localStorage.getItem("atividades")) || [];

data.min = new Date().toISOString().split("T")[0];

function salvar() {
    localStorage.setItem("atividades", JSON.stringify(atividades));
}

function add() {
    if (!desc.value || !tipo.value || !data.value) {
        alert("Preencha tudo!");
        return;
    }

    atividades.push({
        id: Date.now(),
        desc: desc.value,
        tipo: tipo.value,
        data: data.value,
        status: "pendente"
    });

    salvar();
    render();
}

function finalizar(id) {
    atividades = atividades.map(a =>
        a.id === id
            ? { ...a, status: a.status === "pendente" ? "finalizada" : "pendente" }
            : a
    );
    salvar();
    render();
}

function remover(id) {
    atividades = atividades.filter(a => a.id !== id);
    salvar();
    render();
}

function render() {

    let listaFiltrada = atividades
        .filter(a => fTipo.value === "Todos" || a.tipo === fTipo.value)
        .filter(a =>
            (fPend.checked && a.status === "pendente") ||
            (fFin.checked && a.status === "finalizada")
        );

    lista.innerHTML = listaFiltrada.map(a => `
    <tr class="${a.status === "finalizada" ? "finalizada" : ""}">
        <td>${a.desc}</td>
        <td>${a.tipo}</td>
        <td>${a.data.split("-").reverse().join("/")}</td>
        <td>

            <input 
                type="checkbox" 
                class="check-table"
                ${a.status === "finalizada" ? "checked" : ""}
                onchange="finalizar(${a.id})"
            >

            <button class="btn btn-del" onclick="remover(${a.id})">🗑</button>

        </td>
    </tr>
`).join("");

    let resumo = atividades.reduce((acc, a) => {
        acc.total++;
        a.status === "pendente" ? acc.pend++ : acc.fin++;
        return acc;
    }, { total: 0, pend: 0, fin: 0 });

    pend.innerText = resumo.pend;
    fin.innerText = resumo.fin;
    tot.innerText = resumo.total;

    atualizarGrafico();
}

function atualizarGrafico() {

    let dados = [
        ["Tipo", "Quantidade"],
        ["Acadêmica", 0],
        ["Doméstica", 0],
        ["Física", 0],
        ["Lazer", 0]
    ];

    atividades.forEach(a => {
        dados.forEach(d => {
            if (d[0] === a.tipo) {
                d[1]++;
            }
        });
    });

    let data = google.visualization.arrayToDataTable(dados);

    let options = {
        legend: { position: "none" },
        colors: ["#7b2cbf"],
        chartArea: { width: "70%" }
    };

    let chart = new google.visualization.ColumnChart(
        document.getElementById("grafico")
    );

    chart.draw(data, options);
}

render();