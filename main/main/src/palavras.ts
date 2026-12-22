// Lista de palavras em português para a frase-senha.
// Sem acentos (mais fácil de digitar em qualquer teclado) e sem repetidas.
// A entropia de cada palavra é log2(PALAVRAS.length), então quanto maior a lista, melhor.
const TEXTO = `
gato cachorro cavalo vaca porco ovelha cabra galinha pato ganso peru coelho raposa lobo urso tigre leao zebra
girafa macaco gorila elefante camelo veado alce esquilo rato morcego tatu preguica onca jacare cobra lagarto
sapo tartaruga baleia golfinho tubarao foca polvo lula caranguejo camarao lagosta peixe truta salmao atum
sardinha abelha formiga borboleta mosca mosquito besouro aranha grilo cigarra libelula pombo gaivota aguia
falcao coruja tucano arara papagaio canario pardal andorinha cisne pavao flamingo pinguim avestruz
arvore folha galho raiz tronco flor rosa jardim campo floresta mata selva deserto montanha morro colina vale
planicie rio riacho lago lagoa mar oceano praia onda areia ilha cachoeira nascente pedra rocha cascalho barro
lama terra sol lua estrela planeta cometa nuvem chuva neve gelo vento brisa tempestade trovao raio relampago
neblina orvalho geada fogo brasa fumaca cinza chama trilha caverna gruta penhasco duna recife baia enseada
mangue pantano oasis pradaria savana tundra
pao arroz feijao macarrao farinha trigo milho aveia queijo manteiga leite iogurte nata ovo carne frango bife
linguica presunto salame sopa caldo molho tempero sal pimenta alho cebola tomate batata cenoura abobora
beterraba pepino alface couve brocolis espinafre repolho ervilha lentilha grao maca banana laranja limao uva
pera pessego melancia melao abacaxi manga mamao morango cereja ameixa figo goiaba caju coco amora framboesa
acai cafe cha suco agua vinho cerveja bolo biscoito torta doce chocolate mel acucar geleia sorvete pudim
pizza lanche salada churrasco tapioca pastel coxinha
casa porta janela telhado parede piso escada sala quarto cozinha banheiro varanda quintal garagem portao muro
cerca chave tranca cadeado mesa cadeira sofa cama colchao travesseiro cobertor lencol tapete cortina espelho
quadro relogio lampada vela fogao geladeira forno panela frigideira prato copo xicara garfo faca colher jarra
garrafa balde vassoura esponja sabao toalha escova pente sabonete chuveiro torneira pia vaso caixa cesta
bolsa mochila mala carteira moeda nota cartao papel caneta lapis borracha caderno livro revista jornal carta
envelope selo tesoura cola fita corda barbante agulha linha botao tecido camisa calca saia vestido casaco
blusa meia sapato bota chinelo tenis chapeu bone luva cinto oculos anel colar pulseira brinco
cabeca rosto testa olho sobrancelha nariz boca labio lingua dente orelha pescoco ombro braco cotovelo mao
dedo unha peito costas barriga cintura quadril perna joelho pe tornozelo calcanhar pele cabelo barba coracao
pulmao cerebro osso musculo sangue
pai mae filho filha irmao irma avo tio tia primo prima neto neta amigo amiga vizinho colega chefe aluno
professor medico enfermeiro dentista juiz advogado padeiro cozinheiro garcom motorista piloto marinheiro
soldado policial bombeiro pintor escultor escritor poeta cantor musico ator atleta jogador goleiro artista
fazendeiro pescador ferreiro carpinteiro pedreiro eletricista mecanico jardineiro cientista engenheiro
arquiteto fotografo
cidade vila aldeia bairro rua avenida estrada ponte tunel praca parque escola colegio faculdade biblioteca
museu teatro cinema hospital farmacia mercado feira loja padaria banco hotel igreja templo castelo torre
farol porto aeroporto estacao rodoviaria fabrica fazenda sitio chacara fronteira pais estado capital carro
onibus trem metro bicicleta moto caminhao barco navio canoa jangada aviao helicoptero foguete balao patinete
semaforo placa mapa bussola
grande pequeno alto baixo largo estreito longo curto grosso fino pesado leve forte fraco rapido lento quente
frio morno gelado seco molhado limpo sujo novo velho antigo jovem belo feio claro escuro brilhante opaco
suave duro macio liso aspero amargo azedo salgado barulhento calmo quieto tranquilo feliz triste alegre
sereno bravo corajoso medroso esperto tolo sabio humilde gentil educado simples complexo facil dificil rico
pobre cheio vazio aberto fechado certo errado justo livre seguro perigoso secreto magico estranho curioso
raro comum unico inteiro metade perfeito profundo raso distante proximo central cru maduro verde fresco
espesso azul vermelho amarelo roxo laranja marrom preto branco cinza dourado prateado violeta bege turquesa
carmim anil escarlate
andar correr pular saltar nadar voar subir descer entrar sair chegar partir voltar seguir parar ficar viajar
caminhar dancar cantar tocar ouvir olhar ver falar dizer contar gritar sussurrar chamar pedir dar receber
enviar trazer levar pegar soltar segurar jogar lancar chutar bater empurrar puxar abrir fechar ligar
desligar acender apagar montar quebrar consertar construir criar desenhar pintar escrever ler estudar
aprender ensinar lembrar esquecer pensar sonhar imaginar decidir escolher buscar achar encontrar perder
ganhar vencer lutar defender proteger salvar ajudar cuidar amar gostar querer sentir chorar rir sorrir
brincar descansar dormir acordar sentar levantar comer beber cozinhar assar fritar cortar misturar lavar
secar limpar plantar colher cavar regar crescer mudar trocar comprar vender pagar gastar guardar esconder
mostrar provar medir pesar somar dividir
dia noite manha tarde hora minuto segundo semana mes ano seculo tempo ontem hoje amanha agora sempre nunca
verao outono inverno primavera janeiro fevereiro marco abril maio junho julho agosto setembro outubro
novembro dezembro segunda terca quarta quinta sexta sabado domingo ideia sonho historia conto lenda mito
verdade mentira segredo misterio enigma sorte azar destino caminho rumo norte sul leste oeste centro canto
lado frente fundo topo borda meio ponto curva circulo quadrado triangulo forma tamanho peso cor som
silencio ruido musica melodia ritmo cancao voz eco paz guerra amor amizade respeito coragem esperanca
saudade alegria medo raiva calma forca vida morte nome numero letra palavra frase idioma jogo festa viagem
aventura missao tesouro premio medalha trofeu
computador teclado tela mouse cabo antena radio telefone camera video foto robo motor roda engrenagem pilha
bateria energia luz sombra ima metal ferro aco cobre prata ouro bronze vidro plastico madeira couro algodao
seda la futebol basquete volei natacao corrida ciclismo boxe judo capoeira xadrez dama baralho dado bola
rede gol quadra pista raquete piano violao violino flauta tambor guitarra trompete harpa sanfona pandeiro
cavaquinho atabaque
`;

export const PALAVRAS: string[] = Array.from(new Set(TEXTO.split(/\s+/).filter(Boolean)));
