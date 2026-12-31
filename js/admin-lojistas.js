import {
  app,
  firebaseConfig
} from "../config/firebase-config.js";

import {
  getFirestore,
  collection,
    getDocs,
  getDoc,
  addDoc,
  updateDoc,
  setDoc,
  doc,
   query,
  where,
  serverTimestamp,
  runTransaction
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

import {
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

const db =
  getFirestore(app);

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

import {
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

const appCadastro =
  initializeApp(
    firebaseConfig,
    "cadastroLojista"
  );

const authCadastro =
  getAuth(appCadastro);

const listaLojistas =
  document.getElementById("listaLojistas");

const authAdmin =
  getAuth(app);


const emailAdmin =
  document.getElementById("emailAdmin");

const senhaAdmin =
  document.getElementById("senhaAdmin");

const btnLoginAdmin =
  document.getElementById("btnLoginAdmin");

const mensagemLoginAdmin =
  document.getElementById(
    "mensagemLoginAdmin"
  );

const areaLoginAdmin =
  document.getElementById(
    "areaLoginAdmin"
  );

const areaAdministracao =
  document.getElementById(
    "areaAdministracao"
  );

btnLoginAdmin.addEventListener(
  "click",
  async () => {

    const email =
      emailAdmin.value.trim();

    const senha =
      senhaAdmin.value;

    if (!email || !senha) {

      mensagemLoginAdmin.textContent =
        "❌ Informe o e-mail e a senha.";

      return;
    }

    try {

      const resultado =
  await signInWithEmailAndPassword(
    authAdmin,
    email,
    senha
  );


if (
  resultado.user.email !==
  "admin@teste.com"
) {

  mensagemLoginAdmin.textContent =
    "❌ Esta conta não é autorizada como administrador.";

  await authAdmin.signOut();

  return;
}


console.log(
  "Administrador autorizado:",
  resultado.user.email
);

console.log(
  "UID do administrador:",
  resultado.user.uid
);

   const consultaAdministrador =
  query(
    collection(db, "administradores"),
    where("uid", "==", resultado.user.uid)
  );

const respostaAdministrador =
  await getDocs(consultaAdministrador);

if (respostaAdministrador.empty) {

  await addDoc(
    collection(db, "administradores"),
    {
      uid: resultado.user.uid,
      email: resultado.user.email,
      ativo: true
    }
  );

  console.log(
    "Administrador registrado no Firestore:",
    resultado.user.uid
  );

} else {

  console.log(
    "Administrador já registrado no Firestore:",
    resultado.user.uid
  );

}
      
mensagemLoginAdmin.textContent =
  "✅ Administrador autenticado com sucesso.";

      areaAdministracao.style.display =
  "block";

areaLoginAdmin.style.display =
  "none";

carregarLojistas();

      verificarVouchersAntigos();
      
    } catch (erro) {

      console.error(
        "Erro no login do administrador:",
        erro
      );

      mensagemLoginAdmin.textContent =
        "❌ E-mail ou senha inválidos.";

    }

  }
);

async function carregarLojistas() {

  const resposta =
    await getDocs(
      collection(db, "lojistas")
    );

  listaLojistas.innerHTML = "";

  lojistaVoucher.innerHTML = `
  <option value="">
    Selecione a loja
  </option>
`;
  
  resposta.forEach((documento) => {

    const dados =
      documento.data();

   if (dados.ativo === true) {

  const opcao =
    document.createElement("option");

  opcao.value =
    dados.lojistaId;

  opcao.dataset.uid =
    dados.uid;

  opcao.textContent =
    dados.nome + " (" + dados.lojistaId + ")";

  lojistaVoucher.appendChild(opcao);
}
    
    const item =
      document.createElement("div");

    item.innerHTML = `
      <p>
        <strong>${dados.nome}</strong>
      </p>

      <p>
        ID: ${dados.lojistaId}
      </p>

      <p>
        E-mail: ${dados.email}
      </p>

      <p>
        UID:
        ${dados.uid}
      </p>

      <p>
        Criado em:
        ${
          dados.criadoEm
            ? dados.criadoEm.toDate().toLocaleString()
            : "---"
        }
      </p>

      <p>
        Último acesso:
        ${
          dados.ultimoAcesso
            ? dados.ultimoAcesso.toDate().toLocaleString()
            : "---"
        }
      </p>
      
      <p>
  Status:
  ${
    dados.ativo === true
      ? "🟢 Ativo"
      : "🔴 Inativo"
  }
</p>

      <button
        class="btnAlterarStatus"
        data-id="${documento.id}"
        data-ativo="${dados.ativo === true}"
      >
        ${
          dados.ativo === true
            ? "Desativar lojista"
            : "Ativar lojista"
        }
      </button>

      <hr>
    `;

    listaLojistas.appendChild(item);

  });


  document
    .querySelectorAll(".btnAlterarStatus")
    .forEach((botao) => {

      botao.addEventListener("click", async () => {

        botao.disabled = true;
botao.textContent = "Atualizando...";
        
        const idDocumento =
          botao.dataset.id;

        const ativoAtual =
          botao.dataset.ativo === "true";

        const novoStatus =
          !ativoAtual;

        try {

          await updateDoc(
            doc(
              db,
              "lojistas",
              idDocumento
            ),
            {
              ativo: novoStatus
            }
          );

         console.log(
  "Status do lojista atualizado:",
  idDocumento,
  novoStatus
);


alert(
  novoStatus
    ? "✅ Lojista ativado com sucesso."
    : "⚠️ Lojista desativado com sucesso."
);


carregarLojistas();

       } catch (erro) {

  console.error(
    "Erro ao atualizar status do lojista:",
    erro
  );

  botao.disabled = false;

  botao.textContent =
    ativoAtual
      ? "Desativar lojista"
      : "Ativar lojista";

  alert(
    "❌ Não foi possível atualizar o status do lojista."
  );

}

      });

    });

}

carregarLojistas();



const btnNovoLojista =
  document.getElementById("btnNovoLojista");

const areaCadastroLojista =
  document.getElementById("areaCadastroLojista");

const btnNovoVoucher =
  document.getElementById("btnNovoVoucher");

const areaCadastroVoucher =
  document.getElementById("areaCadastroVoucher");

const lojistaVoucher =
  document.getElementById("lojistaVoucher");

const beneficioVoucher =
  document.getElementById("beneficioVoucher");

const clienteVoucher =
  document.getElementById("clienteVoucher");

const validadeVoucher =
  document.getElementById("validadeVoucher");

const btnCriarVoucher =
  document.getElementById("btnCriarVoucher");

const mensagemVoucher =
  document.getElementById("mensagemVoucher");

function gerarCodigoVoucher() {

  const caracteres =
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let codigo =
    "VDB-";

  for (let i = 0; i < 6; i++) {

    const indice =
      Math.floor(
        Math.random() * caracteres.length
      );

    codigo +=
      caracteres[indice];
  }

  return codigo;
}


async function verificarVouchersAntigos() {

  console.log(
    "Verificando vouchers e vínculos dos lojistas..."
  );

  const consultaLojistas =
    await getDocs(
      collection(db, "lojistas")
    );

  const mapaLojistas = {};

  consultaLojistas.forEach((documento) => {

    const dadosLojista =
      documento.data();

    mapaLojistas[
      dadosLojista.lojistaId
    ] = dadosLojista.uid;

  });

  const consultaVouchers =
    await getDocs(
      collection(db, "vouchers")
    );

  console.log(
    "Total de vouchers encontrados:",
    consultaVouchers.size
  );

  let corrigidos = 0;
  let jaCorretos = 0;
  let publicosCorrigidos = 0;
  let publicosJaCorretos = 0;
  let publicosCriados = 0;
  let semLojista = 0;

  let vouchersSemLojista = [];

  for (
    const documento of consultaVouchers.docs
  ) {

    const dadosVoucher =
      documento.data();

    const lojistaId =
      dadosVoucher.lojistaId;

    const uidCorreto =
      mapaLojistas[lojistaId];

    console.log(
      "Voucher:",
      dadosVoucher.codigo,
      "| lojistaId:",
      lojistaId,
      "| lojistaUid atual:",
      dadosVoucher.lojistaUid || "NÃO POSSUI",
      "| UID correto:",
      uidCorreto || "LOJISTA NÃO ENCONTRADO"
    );

    if (!uidCorreto) {

      semLojista++;

      vouchersSemLojista.push(
        dadosVoucher.codigo
      );

      console.warn(
        "Voucher não alterado: lojista não encontrado.",
        dadosVoucher.codigo
      );

      continue;
    }

    if (
      dadosVoucher.lojistaUid ===
      uidCorreto
    ) {

      jaCorretos++;

    } else {

      await updateDoc(
        doc(
          db,
          "vouchers",
          documento.id
        ),
        {
          lojistaUid: uidCorreto
        }
      );

      corrigidos++;

      console.log(
        "UID corrigido no voucher:",
        dadosVoucher.codigo
      );

    }

    const consultaPublica =
      await getDoc(
        doc(
          db,
          "consultas_publicas",
          dadosVoucher.codigo
        )
      );

    if (!consultaPublica.exists()) {

      await setDoc(
        doc(
          db,
          "consultas_publicas",
          dadosVoucher.codigo
        ),
        {
          codigo: dadosVoucher.codigo,
          loja: dadosVoucher.loja || "",
          beneficio: dadosVoucher.beneficio || "",
          dataValidade: dadosVoucher.dataValidade || "",
          status: dadosVoucher.status || "ativo",
          usado: dadosVoucher.usado === true,
          lojistaUid: uidCorreto
        }
      );

      publicosCriados++;

      console.log(
        "Documento público criado:",
        dadosVoucher.codigo
      );

      continue;
    }

    const dadosPublicos =
      consultaPublica.data();

    if (
      dadosPublicos.lojistaUid ===
      uidCorreto
    ) {

      publicosJaCorretos++;

    } else {

      await updateDoc(
        doc(
          db,
          "consultas_publicas",
          dadosVoucher.codigo
        ),
        {
          lojistaUid: uidCorreto
        }
      );

      publicosCorrigidos++;

      console.log(
        "UID corrigido no documento público:",
        dadosVoucher.codigo
      );

    }

  }

  console.log(
    "RESUMO DA VERIFICAÇÃO"
  );

  console.log(
    "Vouchers já corretos:",
    jaCorretos
  );

  console.log(
    "Vouchers corrigidos:",
    corrigidos
  );

  console.log(
    "Documentos públicos criados:",
    publicosCriados
  );

  console.log(
    "Documentos públicos corrigidos:",
    publicosCorrigidos
  );

  console.log(
    "Documentos públicos já corretos:",
    publicosJaCorretos
  );

  console.log(
    "Vouchers sem lojista identificável:",
    semLojista
  );

  console.log(
    "Códigos sem lojista identificável:",
    vouchersSemLojista
  );

}

btnCriarVoucher.addEventListener("click", async () => {

  const lojistaId =
    lojistaVoucher.value;

  const beneficio =
    beneficioVoucher.value.trim();

  const cliente =
    clienteVoucher.value.trim();

  const dataValidade =
    validadeVoucher.value;

  const quantidade =
  Number(
    document.getElementById(
      "quantidadeVoucher"
    ).value
  );
  
 if (
  !lojistaId ||
  !beneficio ||
  !dataValidade ||
  !Number.isInteger(quantidade) ||
  quantidade < 1 ||
  (quantidade === 1 && !cliente)
) {
  mensagemVoucher.textContent =
    "❌ Preencha os campos obrigatórios corretamente.";
  return;
}

  const opcaoSelecionada =
  lojistaVoucher.options[
    lojistaVoucher.selectedIndex
  ];

const nomeLoja =
  opcaoSelecionada.textContent
    .replace(
      " (" + lojistaId + ")",
      ""
    );

const lojistaUid =
  opcaoSelecionada.dataset.uid;

const codigo =
  gerarCodigoVoucher();

 try {

  const codigosCriados = [];

  for (let i = 0; i < quantidade; i++) {

       const codigo =
      gerarCodigoVoucher();

    const voucherRef =
      doc(collection(db, "vouchers"));

    const consultaRef =
      doc(db, "consultas_publicas", codigo);

    await runTransaction(db, async (transacao) => {

      const consultaExistente =
        await transacao.get(consultaRef);

      if (consultaExistente.exists()) {
        throw new Error("Código de voucher já existente.");
      }

      transacao.set(voucherRef, {
        codigo: codigo,
        loja: nomeLoja,
        lojistaId: lojistaId,
        lojistaUid: lojistaUid,
        cliente: cliente,
        beneficio: beneficio,
        dataCriacao: serverTimestamp(),
        dataValidade: dataValidade,
        status: "ativo",
        usado: false
      });

     transacao.set(consultaRef, {
  codigo: codigo,
  loja: nomeLoja,
  lojistaUid: lojistaUid,
  beneficio: beneficio,
  dataValidade: dataValidade,
  status: "ativo",
  usado: false
});

    });

    codigosCriados.push(codigo);

  }

  mensagemVoucher.textContent =
    "✅ " +
    quantidade +
    " voucher(s) criado(s) com sucesso.";

  beneficioVoucher.value = "";
  clienteVoucher.value = "";
  validadeVoucher.value = "";
  lojistaVoucher.value = "";
  document.getElementById(
    "quantidadeVoucher"
  ).value = "1";

  console.log(
    "Vouchers criados com sucesso:",
    codigosCriados
  );

const areaLinks =
  document.getElementById(
    "linksVouchers"
  );

areaLinks.innerHTML =
  "<h3>Links dos vouchers criados:</h3>";

codigosCriados.forEach((codigo) => {

  const link =
    "https://francisco-ivanir.github.io/voucher-bairro/?codigo="
    + codigo;

  const bloco =
    document.createElement("div");

  bloco.innerHTML = `
    <p>
      <strong>Código:</strong>
      ${codigo}
    </p>

    <p>
      ${link}
    </p>

    <button>
      📋 Copiar link
    </button>

    <hr>
  `;

  const botao =
    bloco.querySelector("button");

  botao.addEventListener(
    "click",
    async () => {

      await navigator.clipboard.writeText(
        link
      );

      botao.textContent =
        "✅ Copiado";

    }
  );

  areaLinks.appendChild(bloco);

});
   
  } catch (erro) {

    console.error(
      "Erro ao criar voucher:",
      erro
    );

    mensagemVoucher.textContent =
      "❌ Não foi possível criar o voucher.";
  }

});


btnNovoLojista.addEventListener("click", () => {

  areaCadastroLojista.style.display = "block";

});

btnNovoVoucher.addEventListener("click", () => {

  areaCadastroVoucher.style.display =
    areaCadastroVoucher.style.display === "none"
      ? "block"
      : "none";

});

const btnSalvarLojista =
  document.getElementById("btnSalvarLojista");


btnSalvarLojista.addEventListener("click", async () => {

  const nome =
    document
      .getElementById("nomeNovoLojista")
      .value
      .trim();

  const email =
    document
      .getElementById("emailNovoLojista")
      .value
      .trim();

  const senha =
    document
      .getElementById("senhaNovoLojista")
      .value;

  const mensagem =
    document.getElementById(
      "mensagemCadastroLojista"
    );


  if (!nome || !email || !senha) {

    mensagem.textContent =
      "Preencha nome, e-mail e senha.";

    return;

  }


  mensagem.textContent =
    "Criando lojista...";


  try {

    const resultado =
      await createUserWithEmailAndPassword(
        authCadastro,
        email,
        senha
      );


    console.log(
      "Novo usuário criado no Firebase Authentication:",
      resultado.user.uid
    );


    mensagem.textContent =
      "✅ Usuário criado no Firebase Authentication.";

    const uid =
  resultado.user.uid;


const lojistasExistentes =
  await getDocs(
    collection(db, "lojistas")
  );


const prefixo =
  nome
    .replace(/[^a-zA-ZÀ-ÿ]/g, "")
    .substring(0, 4)
    .toUpperCase();


let maiorNumero = 0;


lojistasExistentes.forEach((documento) => {

  const dados =
    documento.data();

  if (
    dados.lojistaId &&
    dados.lojistaId.startsWith(prefixo)
  ) {

    const numero =
      parseInt(
        dados.lojistaId
          .replace(prefixo, ""),
        10
      );

    if (
      !isNaN(numero) &&
      numero > maiorNumero
    ) {

      maiorNumero = numero;

    }

  }

});


const proximoNumero =
  String(maiorNumero + 1)
    .padStart(3, "0");


const lojistaId =
  prefixo + proximoNumero;


await addDoc(
  collection(db, "lojistas"),
  {
    nome: nome,
    email: email,
    uid: uid,
    lojistaId: lojistaId,
    ativo: true,
    criadoEm: serverTimestamp(),
    ultimoAcesso: null
  }
);


console.log(
  "Lojista criado no Firestore:",
  lojistaId
);


mensagem.textContent =
  "✅ Lojista criado com sucesso. ID: " +
  lojistaId;

    carregarLojistas();
    
  } catch (erro) {

    console.error(
      "Erro ao criar usuário:",
      erro
    );

    mensagem.textContent =
      "❌ Não foi possível criar o usuário.";

  }

});

