// A página inicial mostra o formulário de novo link direto, sem redirecionar:
// cada redirecionamento custa uma viagem a mais ao servidor (~570 ms no
// celular com 4G lento). /links/new continua existindo com o mesmo conteúdo.
export { default, metadata } from "./links/new/page";
