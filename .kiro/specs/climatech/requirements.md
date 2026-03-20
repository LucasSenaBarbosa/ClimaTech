# Documento de Requisitos

## Introdução

O **ClimateTech** é uma plataforma web front-end desenvolvida em React + TypeScript + Next.js que permite aos usuários monitorar em tempo real as condições de salas (temperatura, status do ar-condicionado) e controlar remotamente os dispositivos, além de configurar automações simples. A plataforma é responsiva (desktop, tablet e celular) e oferece personalização visual avançada. O escopo atual cobre apenas o front-end, com dados simulados/mockados, e inclui um documento de integração para futura conexão com backend e banco de dados.

---

## Glossário

- **Sistema**: A plataforma web ClimateTech como um todo.
- **Dashboard**: Tela principal que exibe o resumo de todas as salas cadastradas.
- **Sala**: Ambiente físico monitorado, associado a um dispositivo de controle de ar-condicionado.
- **Dispositivo**: Aparelho de ar-condicionado associado a uma sala, identificado por um ID único (ex: ID do ESP).
- **Usuário**: Pessoa autenticada que utiliza a plataforma.
- **Monitor**: Módulo responsável pela exibição e atualização em tempo real dos dados de temperatura e status dos dispositivos.
- **Controlador**: Módulo responsável pelo envio de comandos remotos aos dispositivos (ligar, desligar, ajustar temperatura, alterar modo).
- **Motor_de_Automação**: Módulo responsável por avaliar e executar regras de automação configuradas pelo usuário.
- **Gerenciador_de_Salas**: Módulo responsável pelo cadastro, edição e remoção de salas.
- **Autenticador**: Módulo responsável pelo cadastro, login, autenticação e gerenciamento de conta do usuário.
- **Personalizador**: Módulo responsável pelas configurações visuais da interface (tema, cor de fundo, opacidade).
- **Indicador_Visual**: Elemento de UI que representa o estado de uma sala por meio de cores (verde, amarelo, vermelho).
- **Modo**: Configuração operacional do ar-condicionado (cool, fan, dry, heat, auto).
- **Regra**: Conjunto de condição + ação configurado pelo usuário para automação.
- **2FA**: Autenticação em dois fatores.
- **Token_2FA**: Código temporário gerado para validação do segundo fator de autenticação.

---

## Requisitos

### Requisito 1: Dashboard — Visão Geral das Salas

**User Story:** Como usuário autenticado, quero visualizar todas as minhas salas em um dashboard centralizado, para que eu possa ter uma visão rápida do estado de cada ambiente.

#### Critérios de Aceitação

1. WHEN o usuário autenticado acessa o Dashboard, THE Sistema SHALL exibir todas as salas cadastradas pelo usuário em formato de cards ou lista.
2. THE Dashboard SHALL exibir, para cada sala, a temperatura atual, o status do Dispositivo (ligado/desligado) e o Modo de operação ativo.
3. THE Indicador_Visual SHALL representar o estado de cada sala com a cor verde quando a temperatura estiver dentro do intervalo ideal, amarelo quando estiver fora do intervalo ideal em até 3°C, e vermelho quando estiver fora do intervalo ideal em mais de 3°C.
4. WHEN o Dashboard é exibido, THE Sistema SHALL apresentar a data e hora da última atualização de cada sala.
5. IF nenhuma sala estiver cadastrada, THEN THE Dashboard SHALL exibir uma mensagem orientando o usuário a cadastrar a primeira sala.
6. THE Dashboard SHALL ser responsivo, adaptando o layout para dispositivos desktop, tablet e celular.

---

### Requisito 2: Monitoramento em Tempo Real

**User Story:** Como usuário, quero que os dados das salas sejam atualizados automaticamente, para que eu possa acompanhar as condições ambientais sem precisar recarregar a página.

#### Critérios de Aceitação

1. WHILE o usuário estiver com o Dashboard aberto, THE Monitor SHALL atualizar os dados de temperatura e status de cada sala em intervalos máximos de 30 segundos.
2. THE Monitor SHALL exibir um gráfico de histórico de temperatura para cada sala, contendo no mínimo as últimas 24 leituras registradas.
3. THE Monitor SHALL exibir o timestamp da última atualização recebida para cada sala no formato "DD/MM/AAAA HH:MM:SS".
4. WHEN uma atualização de dados é recebida, THE Monitor SHALL atualizar o Indicador_Visual da sala correspondente sem recarregar a página inteira.
5. IF a conexão com a fonte de dados for interrompida, THEN THE Monitor SHALL exibir um aviso visual indicando que os dados podem estar desatualizados.

---

### Requisito 3: Controle Remoto de Dispositivos

**User Story:** Como usuário, quero controlar remotamente o ar-condicionado de cada sala, para que eu possa ajustar as condições do ambiente sem estar fisicamente presente.

#### Critérios de Aceitação

1. WHEN o usuário seleciona uma sala, THE Controlador SHALL exibir os controles disponíveis: ligar/desligar, ajuste de temperatura desejada, seleção de Modo e seleção de velocidade do ventilador.
2. WHEN o usuário aciona o comando de ligar ou desligar, THE Controlador SHALL atualizar o status do Dispositivo na interface em até 2 segundos após a confirmação do comando.
3. WHEN o usuário ajusta a temperatura desejada, THE Controlador SHALL aceitar valores inteiros entre 16°C e 30°C e rejeitar valores fora desse intervalo.
4. WHEN o usuário seleciona um Modo, THE Controlador SHALL aceitar os modos: cool, fan, dry, heat e auto.
5. WHERE a funcionalidade de controle de velocidade do ventilador estiver disponível para o Dispositivo, THE Controlador SHALL oferecer as opções: baixa, média, alta e automático.
6. IF um comando remoto falhar, THEN THE Controlador SHALL exibir uma mensagem de erro descritiva e manter o estado anterior do Dispositivo na interface.

---

### Requisito 4: Automação Básica

**User Story:** Como usuário, quero criar regras de automação simples para as salas, para que os dispositivos sejam controlados automaticamente com base em horários ou temperaturas.

#### Critérios de Aceitação

1. THE Motor_de_Automação SHALL permitir que o usuário crie Regras associando uma sala, uma condição (horário ou faixa de temperatura) e uma ação (ligar, desligar ou ajustar temperatura).
2. WHEN o usuário define uma condição de horário, THE Motor_de_Automação SHALL aceitar horários no formato HH:MM e validar que o horário de início é anterior ao horário de fim quando ambos forem definidos.
3. WHEN o usuário define uma condição de faixa de temperatura, THE Motor_de_Automação SHALL aceitar um intervalo com valor mínimo e máximo em graus Celsius, onde o valor mínimo é menor que o valor máximo.
4. WHEN uma condição de Regra é satisfeita, THE Motor_de_Automação SHALL executar a ação configurada e registrar o evento com timestamp.
5. THE Motor_de_Automação SHALL permitir que o usuário ative, desative, edite e exclua Regras existentes.
6. IF duas Regras conflitantes forem configuradas para a mesma sala, THEN THE Motor_de_Automação SHALL exibir um aviso de conflito ao usuário no momento da criação da segunda Regra.
7. THE Motor_de_Automação SHALL exibir a lista de Regras cadastradas por sala, indicando o status de cada Regra (ativa ou inativa).

---

### Requisito 5: Cadastro e Gerenciamento de Salas

**User Story:** Como usuário, quero cadastrar e gerenciar as salas que desejo monitorar, para que eu possa organizar os ambientes conforme minha necessidade.

#### Critérios de Aceitação

1. THE Gerenciador_de_Salas SHALL permitir que o usuário cadastre uma sala informando: nome da sala (obrigatório), identificador do Dispositivo (obrigatório), localização (opcional) e temperatura ideal (obrigatório, em °C).
2. WHEN o usuário submete o formulário de cadastro de sala, THE Gerenciador_de_Salas SHALL validar que o nome da sala contém entre 2 e 50 caracteres e que o identificador do Dispositivo é único entre as salas do usuário.
3. IF o identificador do Dispositivo informado já estiver associado a outra sala do mesmo usuário, THEN THE Gerenciador_de_Salas SHALL exibir uma mensagem de erro indicando duplicidade.
4. THE Gerenciador_de_Salas SHALL permitir que o usuário edite os dados de uma sala cadastrada a qualquer momento.
5. WHEN o usuário solicita a exclusão de uma sala, THE Gerenciador_de_Salas SHALL exibir uma confirmação antes de remover a sala e todos os seus dados associados.
6. THE Gerenciador_de_Salas SHALL listar todas as salas cadastradas pelo usuário, permitindo busca por nome e ordenação por nome ou temperatura atual.

---

### Requisito 6: Autenticação e Gerenciamento de Conta

**User Story:** Como usuário, quero me cadastrar, fazer login com segurança e gerenciar minha conta, para que apenas eu tenha acesso às minhas salas e configurações.

#### Critérios de Aceitação

1. THE Autenticador SHALL permitir que novos usuários se cadastrem informando nome, e-mail e senha, onde a senha deve conter no mínimo 8 caracteres, incluindo letras e números.
2. WHEN o usuário submete o formulário de login com e-mail e senha válidos, THE Autenticador SHALL autenticar o usuário e redirecioná-lo para o Dashboard.
3. IF o e-mail ou a senha informados forem inválidos, THEN THE Autenticador SHALL exibir uma mensagem de erro genérica sem indicar qual campo está incorreto.
4. THE Autenticador SHALL oferecer autenticação em dois fatores (2FA), onde, após validação de e-mail e senha, o usuário recebe um Token_2FA por e-mail ou aplicativo autenticador para concluir o login.
5. WHEN o usuário habilita o 2FA, THE Autenticador SHALL solicitar o Token_2FA em todos os logins subsequentes do usuário.
6. THE Autenticador SHALL garantir que cada usuário acesse exclusivamente as salas e configurações associadas à sua própria conta.
7. THE Autenticador SHALL permitir que o usuário faça upload de uma foto de perfil nos formatos JPG ou PNG, com tamanho máximo de 2 MB.
8. WHEN o usuário solicita redefinição de senha, THE Autenticador SHALL enviar um link de redefinição para o e-mail cadastrado com validade de 30 minutos.
9. THE Autenticador SHALL permitir que o usuário encerre a sessão (logout) a qualquer momento, invalidando o token de autenticação ativo.

---

### Requisito 7: Personalização Visual (Tema e Aparência)

**User Story:** Como usuário, quero personalizar a aparência da interface, para que a plataforma se adapte às minhas preferências visuais e de acessibilidade.

#### Critérios de Aceitação

1. THE Personalizador SHALL oferecer ao usuário a opção de alternar entre tema claro (light) e tema escuro (dark), aplicando a mudança imediatamente em toda a interface sem recarregar a página.
2. THE Personalizador SHALL oferecer uma paleta completa de cores (color picker) para que o usuário selecione a cor de fundo principal da interface.
3. WHEN o usuário seleciona uma cor de fundo, THE Personalizador SHALL aplicar a cor selecionada imediatamente em toda a interface.
4. THE Personalizador SHALL oferecer um controle de opacidade configurável para elementos de fundo, aceitando valores entre 0% e 100%.
5. WHEN o usuário ajusta a opacidade, THE Personalizador SHALL aplicar o valor selecionado em tempo real, sem recarregar a página.
6. THE Personalizador SHALL persistir as preferências visuais do usuário (tema, cor de fundo e opacidade) entre sessões, restaurando as configurações salvas no próximo login.
7. IF as preferências salvas não puderem ser carregadas, THEN THE Personalizador SHALL aplicar o tema claro com as configurações padrão de cor e opacidade.

---

### Requisito 8: Documento de Integração com Backend e Banco de Dados

**User Story:** Como desenvolvedor, quero um documento de integração que descreva como o front-end deverá se conectar ao backend e ao banco de dados, para que a transição do ambiente mockado para o ambiente real seja clara e estruturada.

#### Critérios de Aceitação

1. THE Sistema SHALL incluir um documento de integração descrevendo os endpoints de API REST necessários para cada funcionalidade (Dashboard, Monitoramento, Controle, Automação, Salas e Autenticação).
2. THE Sistema SHALL documentar o contrato de cada endpoint, incluindo: método HTTP, URL, parâmetros de entrada, formato do corpo da requisição (JSON) e formato da resposta esperada.
3. THE Sistema SHALL documentar o modelo de dados (entidades e relacionamentos) necessário para suportar todas as funcionalidades da plataforma.
4. THE Sistema SHALL documentar a estratégia de autenticação da API, incluindo o uso de tokens JWT e o fluxo de renovação de token.
5. THE Sistema SHALL documentar os requisitos de comunicação em tempo real, especificando o protocolo recomendado (ex: WebSocket ou Server-Sent Events) para o módulo de monitoramento.
6. THE Sistema SHALL documentar as variáveis de ambiente necessárias para configurar a conexão do front-end com o backend (ex: URL base da API, chaves públicas).
7. THE Sistema SHALL documentar os critérios de substituição dos dados mockados pelos dados reais da API, indicando os arquivos e módulos front-end que precisarão ser alterados.
