# Plano de Implementação: ClimateTech

## Visão Geral

Implementação incremental do front-end ClimateTech com React + TypeScript + Next.js 14+ (App Router), dados mockados e testes de propriedade com fast-check. Cada tarefa constrói sobre a anterior, culminando na integração completa de todos os módulos.

## Tarefas

- [x] 1. Setup do projeto e estrutura base
  - Inicializar projeto Next.js 14+ com TypeScript e App Router: `npx create-next-app@latest climatech --typescript --tailwind --app`
  - Instalar dependências: `npm install recharts` e `npm install --save-dev fast-check`
  - Criar estrutura de diretórios: `src/app`, `src/components/ui`, `src/components/dashboard`, `src/components/rooms`, `src/components/monitoring`, `src/components/automation`, `src/components/auth`, `src/components/settings`, `src/contexts`, `src/services`, `src/hooks`, `src/types`
  - Configurar `tsconfig.json` com path aliases (`@/*` → `src/*`)
  - _Requisitos: todos_

- [x] 2. Definir tipos TypeScript centrais
  - [x] 2.1 Criar `src/types/index.ts` com todas as interfaces e tipos
    - Implementar interfaces: `User`, `Room`, `DeviceState`, `TemperatureReading`, `AutomationRule`, `AutomationLog`, `ThemePreferences`
    - Implementar tipos: `DeviceMode`, `FanSpeed`, `AutomationAction`, `IndicatorStatus`
    - _Requisitos: 1.3, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 5.1, 7.1, 7.4_

- [x] 3. Criar dados mockados e serviços
  - [x] 3.1 Criar `src/services/mockData.ts` com dados simulados
    - Exportar array de `Room[]` com 3 salas de exemplo
    - Exportar array de `DeviceState[]` com estados para cada sala
    - Exportar `TemperatureReading[][]` com 24 leituras por sala
    - Exportar `AutomationRule[]` com regras de exemplo
    - Exportar usuário de teste com `twoFactorEnabled: false`
    - _Requisitos: 1.1, 2.2, 4.7_

  - [x] 3.2 Criar `src/services/authService.ts`
    - Implementar `login(email, password)`: valida contra mock, retorna `User` ou lança erro
    - Implementar `register(name, email, password)`: valida senha (≥8 chars, letras+números), cria usuário mock
    - Implementar `verify2FA(token)`: valida token mock de 6 dígitos
    - Implementar `logout()`: limpa estado de sessão
    - Implementar `uploadAvatar(file)`: valida formato (JPG/PNG) e tamanho (≤2 MB)
    - _Requisitos: 6.1, 6.2, 6.3, 6.4, 6.7, 6.9_

  - [x] 3.3 Criar `src/services/roomService.ts`
    - Implementar `getRooms(userId)`: retorna salas do usuário
    - Implementar `createRoom(data)`: valida nome (2–50 chars) e `deviceId` único, adiciona ao mock
    - Implementar `updateRoom(id, data)`: atualiza sala no mock
    - Implementar `deleteRoom(id)`: remove sala e dados associados do mock
    - _Requisitos: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 3.4 Criar `src/services/deviceService.ts`
    - Implementar `getDeviceState(roomId)`: retorna `DeviceState` do mock
    - Implementar `sendCommand(roomId, command, value)`: atualiza estado no mock, simula delay de 500ms
    - Implementar `getTemperatureHistory(roomId)`: retorna 24 leituras do mock
    - _Requisitos: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 3.5 Criar `src/services/automationService.ts`
    - Implementar `getRules(roomId)`: retorna regras da sala
    - Implementar `createRule(data)`: valida condições, detecta conflitos, adiciona ao mock
    - Implementar `updateRule(id, data)`: atualiza regra no mock
    - Implementar `deleteRule(id)`: remove regra do mock
    - Implementar `toggleRule(id)`: ativa/desativa regra
    - Implementar `evaluateRules(roomId, deviceState)`: avalia e executa regras ativas, registra log
    - _Requisitos: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [x] 4. Implementar funções utilitárias e lógica de negócio
  - [x] 4.1 Criar `src/utils/validators.ts` com funções de validação puras
    - Implementar `getIndicatorStatus(currentTemp, idealMin, idealMax): IndicatorStatus`
    - Implementar `validateTargetTemp(temp): void` — lança erro se fora de [16, 30]
    - Implementar `validateRoomName(name): void` — lança erro se fora de [2, 50] chars
    - Implementar `validatePassword(password): void` — lança erro se inválida
    - Implementar `validateTempRange(min, max): void` — lança erro se min >= max
    - Implementar `validateSchedule(start, end): void` — lança erro se start >= end
    - Implementar `validateOpacity(value): void` — lança erro se fora de [0, 100]
    - _Requisitos: 1.3, 3.3, 4.2, 4.3, 5.2, 6.1, 7.4_

  - [ ]* 4.2 Escrever testes de propriedade para `getIndicatorStatus`
    - **Propriedade 1: Indicador visual reflete corretamente o desvio de temperatura**
    - **Valida: Requisito 1.3**

  - [ ]* 4.3 Escrever testes de propriedade para `validateTargetTemp`
    - **Propriedade 2: Temperatura alvo sempre dentro dos limites permitidos**
    - **Valida: Requisito 3.3**

  - [ ]* 4.4 Escrever testes de propriedade para `validateTempRange`
    - **Propriedade 3: Validação de intervalo de temperatura na automação**
    - **Valida: Requisito 4.3**

  - [ ]* 4.5 Escrever testes de propriedade para `validateSchedule`
    - **Propriedade 4: Validação de horário na automação**
    - **Valida: Requisito 4.2**

  - [ ]* 4.6 Escrever testes de propriedade para `validateRoomName`
    - **Propriedade 5: Nome de sala dentro dos limites de caracteres**
    - **Valida: Requisito 5.2**

  - [ ]* 4.7 Escrever testes de propriedade para `validatePassword`
    - **Propriedade 7: Senha válida contém letras e números**
    - **Valida: Requisito 6.1**

  - [ ]* 4.8 Escrever testes de propriedade para `validateOpacity`
    - **Propriedade 9: Opacidade dentro do intervalo permitido**
    - **Valida: Requisito 7.4**

- [x] 5. Checkpoint — Garantir que todos os testes de validação passam
  - Garantir que todos os testes passam, perguntar ao usuário se houver dúvidas.

- [ ] 6. Implementar Contexts e Hooks globais
  - [x] 6.1 Criar `src/contexts/AuthContext.tsx`
    - Implementar `AuthProvider` com estado: `user`, `isAuthenticated`, `isLoading`
    - Expor ações: `login`, `logout`, `register`, `verify2FA`, `updateUser`
    - Persistir sessão em `sessionStorage` (sem dados sensíveis)
    - _Requisitos: 6.2, 6.4, 6.5, 6.6, 6.9_

  - [x] 6.2 Criar `src/contexts/ThemeContext.tsx`
    - Implementar `ThemeProvider` com estado: `ThemePreferences`
    - Expor ações: `setMode`, `setBackgroundColor`, `setOpacity`, `savePreferences`, `loadPreferences`
    - Persistir preferências em `localStorage`
    - Aplicar classes CSS e variáveis CSS ao `document.documentElement` imediatamente
    - _Requisitos: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [ ]* 6.3 Escrever testes de propriedade para `savePreferences`/`loadPreferences`
    - **Propriedade 8: Preferências visuais persistem entre sessões (round-trip)**
    - **Valida: Requisito 7.6**

  - [x] 6.4 Criar `src/contexts/RoomsContext.tsx`
    - Implementar `RoomsProvider` com estado: `rooms`, `deviceStates`, `isLoading`
    - Expor ações: `addRoom`, `updateRoom`, `deleteRoom`, `updateDeviceState`
    - _Requisitos: 1.1, 5.1, 5.4, 5.5_

  - [x] 6.5 Criar `src/hooks/useAuth.ts`
    - Hook que consome `AuthContext` e expõe dados e ações de autenticação
    - _Requisitos: 6.2, 6.9_

  - [x] 6.6 Criar `src/hooks/useTheme.ts`
    - Hook que consome `ThemeContext` e expõe preferências e ações de tema
    - _Requisitos: 7.1, 7.6_

  - [x] 6.7 Criar `src/hooks/usePolling.ts`
    - Implementar hook genérico `usePolling(callback, interval, enabled)`
    - Usar `setInterval` com intervalo padrão de 30 s
    - Limpar intervalo no `useEffect` cleanup
    - Garantir que o componente raiz não seja desmontado/remontado durante o polling
    - _Requisitos: 2.1, 2.4_

  - [ ]* 6.8 Escrever testes de propriedade para `usePolling`
    - **Propriedade 10: Polling atualiza dados sem recarregar a página**
    - **Valida: Requisitos 2.1, 2.4**

- [ ] 7. Implementar componentes UI base
  - [x] 7.1 Criar `src/components/ui/Button.tsx`
    - Variantes: `primary`, `secondary`, `danger`, `ghost`
    - Props: `variant`, `size`, `disabled`, `loading`, `onClick`, `type`
    - _Requisitos: todos (componente base)_

  - [x] 7.2 Criar `src/components/ui/Input.tsx`
    - Props: `label`, `error`, `type`, `placeholder`, `value`, `onChange`
    - Exibir mensagem de erro inline abaixo do campo
    - _Requisitos: 5.2, 5.3, 6.1, 6.3_

  - [x] 7.3 Criar `src/components/ui/Card.tsx`
    - Componente de container com suporte a `className` e `children`
    - _Requisitos: 1.1_

  - [x] 7.4 Criar `src/components/ui/Modal.tsx`
    - Props: `isOpen`, `onClose`, `title`, `children`
    - Fechar ao clicar fora ou pressionar Escape
    - _Requisitos: 5.5_

- [ ] 8. Implementar módulo de autenticação
  - [x] 8.1 Criar `src/components/auth/LoginForm.tsx`
    - Campos: e-mail e senha com validação inline
    - Exibir mensagem de erro genérica em falha de login (sem indicar qual campo)
    - Botão de submit com estado de loading
    - Link para `/register`
    - _Requisitos: 6.2, 6.3_

  - [x] 8.2 Criar `src/components/auth/RegisterForm.tsx`
    - Campos: nome, e-mail, senha com validação inline (≥8 chars, letras+números)
    - Botão de submit com estado de loading
    - Link para `/login`
    - _Requisitos: 6.1_

  - [x] 8.3 Criar `src/components/auth/TwoFactorForm.tsx`
    - Campo de 6 dígitos para Token_2FA
    - Botão de verificar com estado de loading
    - _Requisitos: 6.4, 6.5_

  - [x] 8.4 Criar páginas de autenticação
    - `src/app/login/page.tsx` — renderiza `LoginForm`, redireciona para `/dashboard` se autenticado
    - `src/app/register/page.tsx` — renderiza `RegisterForm`, redireciona para `/login` após cadastro
    - `src/app/2fa/page.tsx` — renderiza `TwoFactorForm`, redireciona para `/dashboard` após verificação
    - _Requisitos: 6.2, 6.4_

  - [x] 8.5 Criar `src/app/layout.tsx` com providers globais
    - Envolver aplicação com `AuthProvider`, `ThemeProvider`, `RoomsProvider`
    - Aplicar variáveis CSS de tema ao `<html>`
    - _Requisitos: 7.1, 7.6_

  - [x] 8.6 Criar `src/app/page.tsx` com redirect condicional
    - Redirecionar para `/dashboard` se autenticado, senão para `/login`
    - _Requisitos: 6.2, 6.6_

- [ ] 9. Implementar Dashboard
  - [x] 9.1 Criar `src/components/dashboard/StatusIndicator.tsx`
    - Recebe `status: IndicatorStatus` e exibe círculo colorido (verde/amarelo/vermelho)
    - Usa `getIndicatorStatus` de `validators.ts`
    - _Requisitos: 1.3_

  - [x] 9.2 Criar `src/components/dashboard/RoomCard.tsx`
    - Exibe: nome da sala, temperatura atual, status do dispositivo, modo, `StatusIndicator`, timestamp da última atualização
    - Formato do timestamp: "DD/MM/AAAA HH:MM:SS"
    - Clicável para navegar para `/rooms/[id]`
    - _Requisitos: 1.1, 1.2, 1.4, 2.3_

  - [x] 9.3 Criar `src/components/dashboard/EmptyState.tsx`
    - Exibe mensagem orientando o usuário a cadastrar a primeira sala
    - Botão de ação que navega para `/rooms/new`
    - _Requisitos: 1.5_

  - [x] 9.4 Criar `src/app/dashboard/page.tsx`
    - Renderizar grid responsivo de `RoomCard` (desktop: 3 cols, tablet: 2 cols, mobile: 1 col)
    - Exibir `EmptyState` quando não há salas
    - Integrar `usePolling` para atualizar `deviceStates` a cada 30 s via `deviceService`
    - Proteger rota: redirecionar para `/login` se não autenticado
    - _Requisitos: 1.1, 1.5, 1.6, 2.1, 2.4_

- [ ] 10. Implementar módulo de monitoramento
  - [x] 10.1 Criar `src/components/monitoring/TemperatureChart.tsx`
    - Gráfico de linha com Recharts exibindo as últimas 24 leituras de temperatura
    - Eixo X: timestamp formatado, Eixo Y: temperatura em °C
    - Responsivo com `ResponsiveContainer`
    - _Requisitos: 2.2_

  - [x] 10.2 Criar `src/components/monitoring/ConnectionAlert.tsx`
    - Banner de aviso "Dados podem estar desatualizados" exibido quando `isConnected` é `false`
    - _Requisitos: 2.5_

- [ ] 11. Implementar controle remoto de dispositivos
  - [x] 11.1 Criar `src/components/rooms/DeviceControls.tsx`
    - Toggle ligar/desligar com feedback visual imediato
    - Slider de temperatura (16–30°C) com validação inline
    - Seletor de modo: cool, fan, dry, heat, auto
    - Seletor de velocidade do ventilador: baixa, média, alta, automático
    - Exibir toast de erro se comando falhar, mantendo estado anterior
    - _Requisitos: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 11.2 Criar `src/app/rooms/[id]/page.tsx`
    - Exibir detalhes da sala: nome, localização, temperatura ideal
    - Renderizar `DeviceControls` com estado atual do dispositivo
    - Renderizar `TemperatureChart` com histórico de 24 leituras
    - Renderizar `ConnectionAlert` quando necessário
    - Link para `/rooms/[id]/automations`
    - _Requisitos: 3.1, 2.2, 2.5_

- [ ] 12. Implementar módulo de automação
  - [x] 12.1 Criar `src/components/automation/RuleForm.tsx`
    - Seleção de sala, tipo de condição (horário ou temperatura)
    - Para horário: campos `scheduleStart` e `scheduleEnd` (HH:MM) com validação
    - Para temperatura: campos `tempMin` e `tempMax` com validação (min < max)
    - Seleção de ação: ligar, desligar, ajustar temperatura
    - Campo de temperatura alvo (visível apenas quando ação = `set_temp`)
    - Exibir aviso de conflito se regra conflitar com existente
    - _Requisitos: 4.1, 4.2, 4.3, 4.6_

  - [x] 12.2 Criar `src/components/automation/RuleList.tsx`
    - Listar regras com nome, condição, ação e status (ativa/inativa)
    - Botões de ativar/desativar, editar e excluir por regra
    - _Requisitos: 4.5, 4.7_

  - [x] 12.3 Criar `src/app/rooms/[id]/automations/page.tsx`
    - Renderizar `RuleList` com regras da sala
    - Botão para abrir `RuleForm` em modal para criar nova regra
    - Integrar `automationService.evaluateRules` via `usePolling`
    - _Requisitos: 4.1, 4.4, 4.5, 4.7_

- [ ] 13. Implementar gerenciamento de salas
  - [x] 13.1 Criar `src/components/rooms/RoomForm.tsx`
    - Campos: nome (2–50 chars), deviceId (único), localização (opcional), `idealTempMin`, `idealTempMax`
    - Validação inline em todos os campos obrigatórios
    - Exibir erro de `deviceId` duplicado inline no campo
    - _Requisitos: 5.1, 5.2, 5.3_

  - [x] 13.2 Criar `src/components/rooms/RoomList.tsx`
    - Listar salas com nome, localização e temperatura atual
    - Campo de busca por nome
    - Ordenação por nome ou temperatura atual
    - Botões de editar e excluir por sala
    - _Requisitos: 5.6_

  - [x] 13.3 Criar `src/app/rooms/page.tsx`
    - Renderizar `RoomList` com todas as salas do usuário
    - Botão para navegar para `/rooms/new`
    - _Requisitos: 5.6_

  - [x] 13.4 Criar `src/app/rooms/new/page.tsx`
    - Renderizar `RoomForm` para criação de nova sala
    - Redirecionar para `/rooms` após criação bem-sucedida
    - _Requisitos: 5.1, 5.2, 5.3_

  - [x] 13.5 Implementar modal de confirmação de exclusão de sala
    - Usar componente `Modal` para confirmar antes de deletar
    - Chamar `roomService.deleteRoom` após confirmação
    - _Requisitos: 5.5_

- [x] 14. Checkpoint — Garantir que todos os testes passam e fluxos principais funcionam
  - Garantir que todos os testes passam, perguntar ao usuário se houver dúvidas.

- [ ] 15. Implementar página de configurações
  - [x] 15.1 Criar `src/components/settings/ThemeToggle.tsx`
    - Toggle entre tema claro e escuro
    - Aplicar mudança imediatamente via `ThemeContext`
    - _Requisitos: 7.1_

  - [x] 15.2 Criar `src/components/settings/ColorPicker.tsx`
    - Input de cor nativo (`<input type="color">`) ou paleta customizada
    - Aplicar cor de fundo imediatamente via `ThemeContext`
    - _Requisitos: 7.2, 7.3_

  - [x] 15.3 Criar `src/components/settings/OpacitySlider.tsx`
    - Slider de 0 a 100 para opacidade do fundo
    - Aplicar opacidade imediatamente via `ThemeContext`
    - _Requisitos: 7.4, 7.5_

  - [x] 15.4 Criar `src/app/settings/page.tsx`
    - Seção de conta: nome, e-mail, upload de foto de perfil (JPG/PNG, ≤2 MB)
    - Seção de segurança: habilitar/desabilitar 2FA
    - Seção de aparência: `ThemeToggle`, `ColorPicker`, `OpacitySlider`
    - Botão de salvar preferências visuais
    - Botão de logout
    - _Requisitos: 6.4, 6.5, 6.7, 6.9, 7.1, 7.2, 7.4, 7.6_

- [ ] 16. Implementar testes de propriedade com fast-check
  - [x] 16.1 Criar `src/utils/__tests__/validators.property.test.ts`
    - Configurar jest/vitest com fast-check
    - Implementar teste da Propriedade 1: `getIndicatorStatus` com 100 iterações
    - Implementar teste da Propriedade 2: `validateTargetTemp` rejeita valores fora de [16, 30]
    - Implementar teste da Propriedade 3: `validateTempRange` rejeita quando min >= max
    - Implementar teste da Propriedade 4: `validateSchedule` rejeita quando start >= end
    - Implementar teste da Propriedade 5: `validateRoomName` aceita [2, 50] chars
    - Implementar teste da Propriedade 7: `validatePassword` exige ≥8 chars com letras e números
    - Implementar teste da Propriedade 9: `validateOpacity` aceita apenas [0, 100]
    - _Requisitos: 1.3, 3.3, 4.2, 4.3, 5.2, 6.1, 7.4_

  - [x] 16.2 Criar `src/services/__tests__/deviceId.property.test.ts`
    - Implementar teste da Propriedade 6: `deviceId` único por usuário
    - Verificar que `roomService.createRoom` rejeita `deviceId` duplicado para o mesmo usuário
    - _Requisitos: 5.2, 5.3_

  - [x] 16.3 Criar `src/contexts/__tests__/theme.property.test.ts`
    - Implementar teste da Propriedade 8: round-trip de `savePreferences`/`loadPreferences`
    - Gerar `ThemePreferences` aleatórias e verificar que persistência é fiel
    - _Requisitos: 7.6_

  - [x] 16.4 Criar `src/hooks/__tests__/usePolling.property.test.ts`
    - Implementar teste da Propriedade 10: polling atualiza dados sem remontar componente raiz
    - Usar `renderHook` e verificar que callback é chamado sem unmount/remount
    - _Requisitos: 2.1, 2.4_

- [ ] 17. Responsividade e ajustes finais
  - [x] 17.1 Revisar e ajustar layout responsivo em todas as páginas
    - Dashboard: grid 3 cols (desktop) → 2 cols (tablet) → 1 col (mobile)
    - Rooms e Settings: layout de coluna única em mobile
    - Navegação: menu hamburguer em mobile
    - _Requisitos: 1.6_

  - [x] 17.2 Implementar navegação principal (`src/components/ui/Navbar.tsx`)
    - Links para: Dashboard, Salas, Configurações
    - Exibir nome e avatar do usuário
    - Botão de logout
    - _Requisitos: 6.6, 6.9_

  - [x] 17.3 Aplicar variáveis CSS de tema em todos os componentes
    - Garantir que `ThemeContext` aplica `--bg-color` e `--bg-opacity` via CSS custom properties
    - Verificar que alternância de tema claro/escuro funciona em todos os componentes
    - _Requisitos: 7.1, 7.3, 7.5, 7.7_

- [x] 18. Checkpoint final — Garantir que todos os testes passam e a aplicação está funcional
  - Garantir que todos os testes passam, perguntar ao usuário se houver dúvidas.

## Notas

- Tarefas marcadas com `*` são opcionais e podem ser puladas para um MVP mais rápido
- Cada tarefa referencia requisitos específicos para rastreabilidade
- Os checkpoints garantem validação incremental
- Os testes de propriedade validam as 10 propriedades de correção do documento de design
- Os testes unitários validam exemplos concretos e casos de borda
