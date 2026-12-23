import { app } from "../config/firebase-config.js";

import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

const db = getFirestore(app);

const botao =
  document.getElementById("btnConsultar");

const campoCodigo =
  document.getElementById("codigoVoucher");

const resultado =
  document.getElementById("resultado");

const codigoPeloLink =
  new URLSearchParams(
    window.location.search
  ).get("codigo");

if (codigoPeloLink) {
  campoCodigo.value = codigoPeloLink;
}


// VERIFICAR DATA DE VALIDADE

function verificarValidade(valor) {

  if (typeof valor !== "string") {
    return null;
  }

  let ano;
  let mes;
  let dia;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) {

    const partes = valor.split("/");

    dia = Number(partes[0]);
    mes = Number(partes[1]);
    ano = Number(partes[2]);

  } else if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {

    const partes = valor.split("-");

    ano = Number(partes[0]);
    mes = Number(partes[1]);
    dia = Number(partes[2]);

  } else {
    return null;
  }

  const data = new Date(ano, mes - 1, dia);

  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  data.setHours(23, 59, 59, 999);

  return data;
}


// FORMATAR DATA PARA EXIBICAO

function formatarData(data) {

  return data.toLocaleDateString("pt-BR");

}


// CONSULTAR VOUCHER

botao.addEventListener("click", async () => {

  const codigo =
    campoCodigo.value.trim().toUpperCase();

  resultado.textContent = "";

  if (!codigo || codigo.includes("/")) {

    resultado.textContent =
      "Informe um código de voucher válido.";

    return;

  }

  resultado.textContent =
    "Consultando...";

  try {

    const consultaRef =
      doc(db, "consultas_publicas", codigo);

    const resposta =
      await getDoc(consultaRef);

    if (!resposta.exists()) {

      resultado.textContent =
        "❌ Voucher não encontrado.";

      return;

    }

    const dados = resposta.data();

    const validade =
      verificarValidade(dados.dataValidade);

    let situacao;
    let mensagem;

    if (
      dados.usado === true ||
      dados.status === "utilizado"
    ) {

      situacao = "❌ Voucher já utilizado";

      mensagem =
        "Este voucher não pode ser utilizado novamente.";

    } else if (!validade) {

      situacao = "⚠️ Validade não informada";

      mensagem =
        "Consulte a loja responsável.";

    } else if (new Date() > validade) {

      situacao = "❌ Voucher vencido";

      mensagem =
        "Este voucher não pode ser utilizado.";

    } else if (dados.status === "ativo") {

      situacao = "✅ Voucher disponível";

      mensagem =
        "Voucher dentro da validade.";

    } else {

      situacao = "⚠️ Voucher indisponível";

      mensagem =
        "Consulte a loja responsável.";

    }


    // EXIBIR SOMENTE DADOS PUBLICOS

    resultado.textContent = "";

    const titulo =
      document.createElement("h3");

    titulo.textContent = situacao;

    resultado.appendChild(titulo);

    const informacoes = [
      ["Loja", dados.loja],
      ["Benefício", dados.beneficio],
      ["Código", dados.codigo],
      [
        "Válido até",
        validade
          ? formatarData(validade)
          : "Não informado"
      ]
    ];

    informacoes.forEach(([nome, valor]) => {

      const paragrafo =
        document.createElement("p");

      paragrafo.textContent =
        `${nome}: ${valor || "Não informado"}`;

      resultado.appendChild(paragrafo);

    });

    const aviso =
      document.createElement("p");

    aviso.textContent = mensagem;

    resultado.appendChild(aviso);

  } catch (erro) {

    console.error(
      "Erro ao consultar voucher:",
      erro
    );

    resultado.textContent =
      "❌ Não foi possível consultar o voucher. Tente novamente.";

  }

});


// CONSULTA AUTOMATICA PELO LINK

if (codigoPeloLink) {

  botao.click();

}
