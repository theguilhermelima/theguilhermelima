const texto = "Engenheiro de Software | Pós-graduando em Engenharia de Dados | Analista de Dados";
const elemento = document.getElementById("maquina");

let i = 0;
const velocidade = 60; // milissegundos entre cada letra

function escrever() {
  if (i < texto.length) {
    elemento.textContent += texto.charAt(i);
    i++;
    setTimeout(escrever, velocidade);
  }
}

escrever();