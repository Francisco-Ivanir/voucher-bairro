import {
  app,
  auth
} from "../config/firebase-config.js";

import {
  getFirestore,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

const db = getFirestore(app);

onAuthStateChanged(auth, (usuario) => {

  const areaLogin =
    document.getElementById("areaLogin");

  const painelLojista =
    document.getElementById("painelLojista");

  if (usuario) {

    console.log(
      "Estado de autenticação: autenticado",
      usuario.email
    );

    buscarLojistaPorUid(usuario.uid)
      .then((resposta) => {

       if (resposta.empty) {

  console.log(
    "Nenhum lojista encontrado para este UID."
  );

  dadosLojistaAtual = null;

  painelLojista.style.display = "none";

  areaLogin.style.display = "block";

  const mensagemLogin =
    document.getElementById("mensagemLogin");

  if (mensagemLogin) {

    mensagemLogin.textContent =
      "Esta conta não está vinculada a um lojista.";

  }

  return;
}

        const documento =
          resposta.docs[0];

        console.log(
          "Lojista encontrado pelo UID:",
          documento.data()
        );

        dadosLojistaAtual =
          documento.data();

        if (
          dadosLojistaAtual.uid !== usuario.uid
        ) {

          console.log(
            "UID do lojista não corresponde ao usuário autenticado."
          );

          dadosLojistaAtual = null;

          return;
        }

        console.log(
          "Lojista atual definido pelo UID:",
          dadosLojistaAtual.lojistaId
        );

       const referenciaLojista =
  doc(
    db,
    "lojistas",
    documento.id
  );

updateDoc(
  referenciaLojista,
  {
    ultimoAcesso: serverTimestamp()
  }
)
.then(() => {

  console.log(
    "Último acesso do lojista atualizado."
  );

})
.catch((erro) => {

  console.error(
    "Erro ao atualizar último acesso:",
    erro
  );

});
        
        if (dadosLojistaAtual.ativo !== true) {

  console.log(
    "Lojista está inativo e não pode operar."
  );

          const mensagemLogin =
  document.getElementById("mensagemLogin");

if (mensagemLogin) {

  mensagemLogin.textContent =
    "Acesso bloqueado. Entre em contato com o administrador.";

}

          const identificacaoLojista =
  document.getElementById("identificacaoLojista");

if (identificacaoLojista) {

  identificacaoLojista.textContent =
    "Loja: ---";

}
          
  dadosLojistaAtual = null;

  painelLojista.style.display = "none";

  return;
}

        const mensagemLogin =
  document.getElementById("mensagemLogin");

if (mensagemLogin) {

  mensagemLogin.textContent = "";

}
        
        const identificacaoLojista =
  document.getElementById("identificacaoLojista");

if (identificacaoLojista) {

  identificacaoLojista.textContent =
  dadosLojistaAtual.nome +
  " | " +
  dadosLojistaAtual.lojistaId +
  " · " +
  (
    dadosLojistaAtual.ativo === true
      ? "🟢 Ativa"
      : "🔴 Inativa"
  );

}
        
        painelLojista.style.display = "block";
        
      });

   areaLogin.style.display = "none";
painelLojista.style.display = "none";

  } else {

    console.log(
      "Estado de autenticação: não autenticado"
    );

    dadosLojistaAtual = null;

    areaLogin.style.display = "block";
    painelLojista.style.display = "none";

  }

});

const btnLogin =
  document.getElementById("btnLogin");

btnLogin.addEventListener("click", async () => {

  const email =
    document.getElementById("emailLojista").value.trim();

  const senha =
    document.getElementById("senhaLojista").value;

  const mensagem =
    document.getElementById("mensagemLogin");

  if (!email || !senha) {

    mensagem.textContent =
      "Digite o e-mail e a senha.";

    return;

  }

  mensagem.textContent =
    "Entrando...";

  try {

    const resultadoLogin =
      await signInWithEmailAndPassword(
        auth,
        email,
        senha
      );

    console.log(
      "Lojista autenticado:",
      resultadoLogin.user.email
    );

    mensagem.textContent =
      "✅ Login realizado com sucesso.";

  } catch (erro) {

    console.error(
      "Erro no login:",
      erro
    );

    mensagem.textContent =
      "❌ E-mail ou senha incorretos.";

  }

});

const btnLogout =
  document.getElementById("btnLogout");

btnLogout.addEventListener("click", async () => {

  try {

    await signOut(auth);

    const identificacaoLojista =
  document.getElementById("identificacaoLojista");

if (identificacaoLojista) {

  identificacaoLojista.textContent =
    "Loja: ---";

}
    
    console.log(
      "Logout realizado com sucesso."
    );

  } catch (erro) {

    console.error(
      "Erro ao realizar logout:",
      erro
    );

  }

});

let filtroStatusConfigurado = false;

async function buscarLojistaPorUid(uid) {
  const consulta = query(
    collection(db, "lojistas"),
    where("uid", "==", uid)
  );

  const resposta =
    await getDocs(consulta);

  console.log(
    "Lojistas encontrados pelo UID:",
    resposta.size
  );

  return resposta;
}

let dadosLojistaAtual = null;

console.log(
  "Aguardando identificação do lojista pelo e-mail autenticado."
);

function lojistaPodeOperar(dadosLojista) {

  if (!dadosLojista) {

    console.log(
      "Lojista não encontrado."
    );

    return false;

  }

if (
  dadosLojista.lojistaId !==
  configuracaoLojista.lojistaId
) {

  console.log(
    "⚠️ ID do lojista não corresponde à configuração."
  );

  return false;

}
  
  if (dadosLojista.ativo !== true) {

    console.log(
      "Lojista está bloqueado ou inativo."
    );

    return false;

  }

  return true;

}

function obterDadosLojistaAtual() {

  return dadosLojistaAtual;

}

function obterStatusVoucher(dadosVoucher) {

  if (
    dadosVoucher.usado === true ||
    dadosVoucher.status === "utilizado"
  ) {
    return "utilizado";
  }

  const dataValidade = dadosVoucher.dataValidade;

  if (typeof dataValidade !== "string") {
    return "vencido";
  }

  let ano;
  let mes;
  let dia;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dataValidade)) {

    const partes = dataValidade.split("/");

    dia = Number(partes[0]);
    mes = Number(partes[1]);
    ano = Number(partes[2]);

  } else if (/^\d{4}-\d{2}-\d{2}$/.test(dataValidade)) {

    const partes = dataValidade.split("-");

    ano = Number(partes[0]);
    mes = Number(partes[1]);
    dia = Number(partes[2]);

  } else {

    return "vencido";

  }

  const validade = new Date(
    ano,
    mes - 1,
    dia,
    23,
    59,
    59,
    999
  );

  if (
    validade.getFullYear() !== ano ||
    validade.getMonth() !== mes - 1 ||
    validade.getDate() !== dia
  ) {
    return "vencido";
  }

  if (new Date() > validade) {
    return "vencido";
  }

  return "ativo";

}

function lojistaEstaAtivo() {

  if (!dadosLojistaAtual) {

   console.log(
  "⏳ Aguardando dados do lojista."
);

    return false;

  }

  if (dadosLojistaAtual.ativo === true) {

    console.log(
  "Loja autorizada:",
  dadosLojistaAtual.nome,
  "| ID:",
  dadosLojistaAtual.lojistaId
);
    
    console.log(
      "Lojista autorizado a operar."
    );

    return true;

  }

  console.log(
    "⚠️ Lojista não está autorizado a operar."
  );

  return false;

}

const resumoLoja =
  document.getElementById("resumoLoja");

const resumoLojistaId =
  document.getElementById("resumoLojistaId");

const resumoUltimoAcesso =
  document.getElementById("resumoUltimoAcesso");

const resumoStatusLoja =
  document.getElementById("resumoStatusLoja");

const nomeLojaPainel =
  document.getElementById("nomeLojaPainel");

const botao = document.getElementById("btnConsultar");


botao.addEventListener("click", async () => {

  const codigo =
    document.getElementById("codigoVoucher").value.trim();

  const resultado =
    document.getElementById("resultado");


  if (!codigo) {

    resultado.innerHTML =
      "Digite o código do voucher.";

    return;

  }

if (!lojistaEstaAtivo()) {

  resultado.innerHTML =
    "❌ Este lojista não está autorizado a operar.";

  return;

}
  
  resultado.innerHTML =
    "Consultando voucher...";


  try {

    const consulta = query(
      collection(db, "vouchers"),
      where("codigo", "==", codigo)
    );


   const resposta = await getDocs(consulta);


if (resposta.empty) {

  resultado.innerHTML =
    "❌ Voucher não encontrado.";

  return;

}


const documentoVoucher =
  resposta.docs[0];

const dadosVoucher =
  documentoVoucher.data();


const lojistaIdConsulta =
  dadosLojistaAtual.lojistaId;

    
if (
  dadosVoucher.lojistaId !==
  lojistaIdConsulta
) {

  console.log(
    "⚠️ Voucher pertence a outro lojista."
  );

  resultado.innerHTML =
    "❌ Este voucher não pertence a esta loja.";

  return;

}

const consultaLojaUid = query(
  collection(db, "vouchers"),
  where("lojistaUid", "==", dadosLojistaAtual.uid)
);

console.log(
  "UID do lojista autenticado:",
  dadosLojistaAtual.uid
);

const respostaLoja =
  await getDocs(consultaLojaUid);

    console.log(
  "Quantidade de vouchers da loja:",
  respostaLoja.size
);
    
let ativos = 0;
let utilizados = 0;
let vencidos = 0;

let ativosLoja = 0;
let utilizadosLoja = 0;
let vencidosLoja = 0;

    const listaVouchers =
  document.getElementById("listaVouchers");

listaVouchers.innerHTML = "";

   const filtroStatusSelect =
  document.getElementById("filtroStatus");

const filtroStatus =
  filtroStatusSelect.value;

console.log(
  "Filtro encontrado:",
  filtroStatus
);

if (!filtroStatusConfigurado) {

  filtroStatusConfigurado = true;

  filtroStatusSelect.addEventListener("change", () => {
    
  const novoFiltro =
    filtroStatusSelect.value;

  listaVouchers.innerHTML = "";

  respostaLoja.forEach((documentoLoja) => {

    const dadosLoja =
      documentoLoja.data();

console.log(
  "Data original do voucher:",
  dadosLoja.dataCriacao
);

console.log(
  "Tipo da data:",
  typeof dadosLoja.dataCriacao
);

console.log(
  "Método toDate:",
  typeof dadosLoja.dataCriacao?.toDate
);

console.log(
  "Data convertida:",
  typeof dadosLoja.dataCriacao?.toDate === "function"
    ? dadosLoja.dataCriacao.toDate().toLocaleString("pt-BR")
    : "toDate indisponível"
);
    
    const statusVoucher =
  obterStatusVoucher(dadosLoja);

    if (
      novoFiltro !== "todos" &&
      novoFiltro !== statusVoucher
    ) {

      return;

    }

    listaVouchers.innerHTML += `

      <div>

        <hr>

        <p>
        <strong>Loja:</strong>
        ${dadosLoja.loja}
        </p>

        <p>
        <strong>ID do lojista:</strong>
        ${dadosLoja.lojistaId}
        </p>

     <p>
<strong>Código:</strong>
${dadosLoja.codigo}
</p>

       <p>
<strong>Cliente:</strong>
${dadosLoja.cliente}
</p>

<p>
<strong>Criado em:</strong>
${
  dadosLoja.dataCriacao &&
  typeof dadosLoja.dataCriacao.toDate === "function"
    ? dadosLoja.dataCriacao
        .toDate()
        .toLocaleString("pt-BR")
    : dadosLoja.dataCriacao &&
      typeof dadosLoja.dataCriacao.seconds === "number"
      ? new Date(
          dadosLoja.dataCriacao.seconds * 1000
        ).toLocaleString("pt-BR")
      : "---"
}
</p>

<p>
<strong>Benefício:</strong>
${dadosLoja.beneficio}
</p>

        <p>
        <strong>Válido até:</strong>
        ${dadosLoja.dataValidade}
        </p>

        <p>
        <strong>Status:</strong>
        ${
          statusVoucher === "utilizado"
            ? "🔵 UTILIZADO"
            : statusVoucher === "vencido"
              ? "🔴 VENCIDO"
              : "🟢 ATIVO"
        }
        </p>

      </div>

    `;

  });

});

  }
    
respostaLoja.forEach((documentoLoja) => {

  const dadosLoja =
    documentoLoja.data();

 const statusVoucher =
  obterStatusVoucher(dadosLoja);

  if (
  filtroStatus !== "todos" &&
  filtroStatus !== statusVoucher
) {
  return;
}

  const criadoEmFormatado =
  dadosLoja.dataCriacao &&
  typeof dadosLoja.dataCriacao.toDate === "function"
    ? dadosLoja.dataCriacao
        .toDate()
        .toLocaleString("pt-BR")
    : typeof dadosLoja.dataCriacao === "string"
      ? dadosLoja.dataCriacao
      : "---";
  
  listaVouchers.innerHTML += `

  <div>

    <hr>

<p>
<strong>Loja:</strong>
${dadosLoja.loja}
</p>

<p>
<strong>ID do lojista:</strong>
${dadosLoja.lojistaId}
</p>

    <p>
    <strong>Código:</strong>
    ${dadosLoja.codigo}
    </p>

    <p>
<strong>Cliente:</strong>
${dadosLoja.cliente}
</p>

<p>
<strong>Criado em:</strong>
${criadoEmFormatado}
</p>

<p>
<strong>Benefício:</strong>
${dadosLoja.beneficio}
</p>

    <p>
    <strong>Válido até:</strong>
    ${dadosLoja.dataValidade}
    </p>

  <p>
<strong>Status:</strong>
${
  statusVoucher === "utilizado"
    ? "🔵 UTILIZADO"
    : statusVoucher === "vencido"
      ? "🔴 VENCIDO"
      : "🟢 ATIVO"
}
</p>

  </div>

`;
  
  console.log(
  "Voucher da loja:",
  dadosLoja.codigo
);
  
  if (
    dadosLoja.usado === true ||
    dadosLoja.status === "utilizado"
  ) {

    utilizadosLoja++;

  } else {

    const partesLoja =
      dadosLoja.dataValidade.split("/");

    const validadeLoja =
      new Date(
        partesLoja[2],
        partesLoja[1] - 1,
        partesLoja[0]
      );

    if (new Date() > validadeLoja) {

      vencidosLoja++;

    } else {

      ativosLoja++;

    }

  }

});

    document.getElementById("vouchersAtivos").textContent =
  ativosLoja;

document.getElementById("vouchersUtilizados").textContent =
  utilizadosLoja;

document.getElementById("vouchersVencidos").textContent =
  vencidosLoja;
    
    if (resposta.empty) {

      resultado.innerHTML =
        "❌ Voucher não encontrado.";

      return;

    }


    resposta.forEach((documento) => {

     const dados = documento.data();

if (
  dados.usado === true ||
  dados.status === "utilizado"
) {

  utilizados++;

} else {

  const hoje = new Date();

  const partes =
    dados.dataValidade.split("/");

  const validade = new Date(
    partes[2],
    partes[1] - 1,
    partes[0]
  );

  if (hoje > validade) {

    vencidos++;

  } else {

    ativos++;

  }

}

const nomeLojaAtual =
  dadosLojistaAtual
    ? dadosLojistaAtual.nome
    : "---";

resumoLoja.textContent =
  nomeLojaAtual;

resumoLojistaId.textContent =
  dadosLojistaAtual
    ? dadosLojistaAtual.lojistaId
    : "---";

      resumoUltimoAcesso.textContent =
  dadosLojistaAtual &&
  dadosLojistaAtual.ultimoAcesso
    ? dadosLojistaAtual.ultimoAcesso
        .toDate()
        .toLocaleString()
    : "---";


resumoStatusLoja.textContent =
  dadosLojistaAtual
    ? (
        dadosLojistaAtual.ativo === true
          ? "🟢 Ativa"
          : "🔴 Inativa"
      )
    : "---";

      nomeLojaPainel.textContent =
  dadosLojistaAtual
    ? "🏪 " + dadosLojistaAtual.nome
    : "🏪 Carregando loja...";
      
 console.log(
  "Lojista atual:",
  dadosLojistaAtual.lojistaId
);
      
      if (dados.usado === true || dados.status === "utilizado") {

        resultado.innerHTML = `

          <h3>❌ Voucher já utilizado</h3>

          <p>
          Código: ${dados.codigo}
          </p>

          <p>
          Este voucher não pode ser utilizado novamente.
          </p>

        `;

        return;

      }

const hoje = new Date();

const partes =
  dados.dataValidade.split("/");

const validade = new Date(
  partes[2],
  partes[1] - 1,
  partes[0]
);

const vencido = hoje > validade;

      if (vencido) {

  resultado.innerHTML = `

    <h3>❌ Voucher vencido</h3>

    <p>
    Loja: ${dados.loja}
    </p>

    <p>
    Benefício: ${dados.beneficio}
    </p>

    <p>
    Código: ${dados.codigo}
    </p>

    <p>
    Válido até: ${dados.dataValidade}
    </p>

    <p>
    Este voucher não pode ser utilizado.
    </p>

  `;

  return;

}

      if (!dados.lojistaId) {

  resultado.innerHTML = `

    <h3>⚠️ Voucher sem lojista identificado</h3>

    <p>
    Código: ${dados.codigo}
    </p>

    <p>
    Este voucher não pode ser utilizado até que
    seja associado a um lojista.
    </p>

  `;

  return;

}
      
      resultado.innerHTML = `

        <h3>✅ Voucher válido</h3>

<p>
Loja:
${dados.loja}
</p>

<p>
ID do lojista: ${dados.lojistaId}
</p>

<p>
Cliente:
${dados.cliente}
</p>

<p>
Benefício:
${dados.beneficio}
</p>

<p>
Código: ${dados.codigo}
</p>


<p>
Data de criação: ${
  dados.dataCriacao &&
  typeof dados.dataCriacao.toDate === "function"
    ? dados.dataCriacao.toDate().toLocaleString("pt-BR")
    : dados.dataCriacao &&
      typeof dados.dataCriacao.seconds === "number"
      ? new Date(
          dados.dataCriacao.seconds * 1000
        ).toLocaleString("pt-BR")
      : dados.dataCriacao || "---"
}
</p>


<p>
Válido até: ${dados.dataValidade}
</p>

<p>
Status: ativo
</p>

        <button id="btnBaixar">
        Dar baixa no voucher
        </button>

      `;


      const btnBaixar =
        document.getElementById("btnBaixar");


      btnBaixar.addEventListener("click", async () => {

        btnBaixar.disabled = true;

        btnBaixar.textContent =
          "Processando...";


       try {

  const dadosLojista =
    obterDadosLojistaAtual();


  if (
    !dadosLojista ||
    dados.lojistaId !==
    dadosLojista.lojistaId
  ) {

    console.log(
      "⚠️ Bloqueio de segurança: voucher não pertence ao lojista atual."
    );

    btnBaixar.disabled = false;

    btnBaixar.textContent =
      "Dar baixa no voucher";

    resultado.innerHTML =
      "❌ Este voucher não pertence a esta loja.";

    return;

  }


  await updateDoc(documento.ref, {

    usado: true,
    status: "utilizado"

  });


          resultado.innerHTML = `

            <h3>✅ Voucher utilizado</h3>

            <p>
            Código: ${dados.codigo}
            </p>

            <p>
            A baixa foi registrada com sucesso.
            </p>

            <p>
            Este voucher não poderá ser utilizado novamente.
            </p>

          `;


        } catch (erro) {

          console.error(
            "Erro ao dar baixa:",
            erro
          );


          btnBaixar.disabled = false;

          btnBaixar.textContent =
            "Dar baixa no voucher";


          resultado.innerHTML += `

            <p>
            ❌ Erro ao registrar a baixa.
            </p>

          `;

        }

      });

    });
    
  } catch (erro) {

    console.error(
      "Erro ao consultar voucher:",
      erro
    );


    resultado.innerHTML =
      "❌ Ocorreu um erro ao consultar o voucher.";

  }

});

