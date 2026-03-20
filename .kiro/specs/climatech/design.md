# Documento de Design Técnico — ClimateTech

## Visão Geral

O ClimateTech é uma plataforma web front-end construída com **React + TypeScript + Next.js** que permite monitorar e controlar remotamente dispositivos de ar-condicionado em múltiplas salas. O escopo atual cobre exclusivamente o front-end, com dados simulados (mockados), e inclui um documento de integração para futura conexão com backend e banco de dados.

### Objetivos de Design

- Interface responsiva para desktop, tablet e celular
- Tema light/dark com color picker e opacidade configurável
- Atualização de dados em tempo real via polling (mock)
- Autenticação com 2FA simulado
- Automação baseada em regras de horário e temperatura
- Separação clara entre camada de dados (mock/API) e camada de UI

---

## Arquitetura

### Visão Geral da Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                     Next.js App Router                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │  /login  │  │/dashboard│  │  /rooms  │  │/settings│ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘  │
│                                                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              Context / State Layer                   │ │
│  │  AuthContext │ ThemeContext │ RoomsContext           │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              Services / Data Layer                   │ │
│  │  mockData │ usePolling │ automationEngine            │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Decisões de Arquitetura

- **App Router (Next.js 14+)**: layouts aninhados facilitam proteção de rotas e compartilhamento de contexto.
- **Context API + useReducer**: estado global leve sem dependência de biblioteca externa (Redux/Zustand), adequado para o escopo atual.
- **Camada de serviços isolada**: todos os acessos a dados passam por `src/services/`, facilitando a substituição de mocks por chamadas reais de API.
- **Polling com `setInterval`**: simula atualizações em tempo real; será substituído por WebSocket/SSE na integração real.

---

## Componentes e Interfaces

### Estrutura de Diretórios

```
src/
├── app/
│   ├── layout.tsx                  # Layout raiz (providers globais)
│   ├── page.tsx                    # Redirect para /dashboard ou /login
│   ├── login/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── dashboard/
│   │   └── page.tsx
│   ├── rooms/
│   │   ├── page.tsx                # Lista de salas
│   │   ├── new/page.tsx            # Cadastro de sala
│   │   └── [id]/
│   │       ├── page.tsx            # Detalhes / controle
│   │       └── automations/page.tsx
│   ├── settings/
│   │   └── page.tsx                # Conta + personalização visual
│   └── 2fa/
│       └── page.tsx
├── components/
│   ├── ui/                         # Componentes base (Button, Input, Card, Modal)
│   ├── dashboard/
│   │   ├── RoomCard.tsx
│   │   ├── StatusIndicator.tsx
│   │   └── EmptyState.tsx
│   ├── rooms/
│   │   ├── RoomForm.tsx
│   │   ├── RoomList.tsx
│   │   └── DeviceControls.tsx
│   ├── monitoring/
│   │   ├── TemperatureChart.tsx
│   │   └── ConnectionAlert.tsx
│   ├── automation/
│   │   ├── RuleForm.tsx
│   │   └── RuleList.tsx
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── TwoFactorForm.tsx
│   └── settings/
│       ├── ThemeToggle.tsx
│       ├── ColorPicker.tsx
│       └── OpacitySlider.tsx
├── contexts/
│   ├── AuthContext.tsx
│   ├── ThemeContext.tsx
│   └── RoomsContext.tsx
├── services/
│   ├── mockData.ts                 # Dados simulados
│   ├── roomService.ts              # CRUD de salas (mock)
│   ├── deviceService.ts            # Comandos de dispositivo (mock)
│   ├── automationService.ts        # Motor de automação (mock)
│   └── authService.ts              # Autenticação (mock)
├── hooks/
│   ├── usePolling.ts               # Polling genérico
│   ├── useTheme.ts
│   └── useAuth.ts
└── types/
    └── index.ts                    # Todas as interfaces TypeScript
```

### Componentes Principais

#### RoomCard
Exibe resumo de uma sala no dashboard: nome, temperatura atual, status do dispositivo, modo, indicador visual colorido e timestamp da última atualização.

#### DeviceControls
Painel de controle remoto: toggle ligar/desligar, slider de temperatura (16–30°C), seletor de modo (cool/fan/dry/heat/auto), seletor de velocidade do ventilador.

#### TemperatureChart
Gráfico de linha com as últimas 24 leituras de temperatura de uma sala. Usa a biblioteca **Recharts**.

#### RuleForm
Formulário de criação/edição de regra de automação: seleção de sala, tipo de condição (horário ou temperatura), valores da condição e ação resultante.

#### ThemeToggle / ColorPicker / OpacitySlider
Controles de personalização visual que aplicam mudanças imediatamente via ThemeContext.

---

## Modelos de Dados

### Interfaces TypeScript (`src/types/index.ts`)

```typescript
// Usuário autenticado
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;       // URL da foto de perfil
  twoFactorEnabled: boolean;
}

// Sala monitorada
export interface Room {
  id: string;
  userId: string;
  name: string;             // 2–50 caracteres
  deviceId: string;         // ID único do dispositivo (ESP)
  location?: string;
  idealTempMin: number;     // °C — limite inferior do intervalo ideal
  idealTempMax: number;     // °C — limite superior do intervalo ideal
  createdAt: string;        // ISO 8601
}

// Leitura de estado do dispositivo
export interface DeviceState {
  roomId: string;
  currentTemp: number;      // °C
  targetTemp: number;       // 16–30 °C
  isOn: boolean;
  mode: DeviceMode;
  fanSpeed: FanSpeed;
  lastUpdated: string;      // ISO 8601
}

export type DeviceMode = 'cool' | 'fan' | 'dry' | 'heat' | 'auto';
export type FanSpeed = 'low' | 'medium' | 'high' | 'auto';

// Leitura histórica de temperatura
export interface TemperatureReading {
  roomId: string;
  temp: number;
  timestamp: string;        // ISO 8601
}

// Regra de automação
export interface AutomationRule {
  id: string;
  roomId: string;
  name: string;
  conditionType: 'schedule' | 'temperature';
  // Condição de horário
  scheduleStart?: string;   // HH:MM
  scheduleEnd?: string;     // HH:MM
  // Condição de temperatura
  tempMin?: number;
  tempMax?: number;
  // Ação
  action: AutomationAction;
  targetTemp?: number;      // usado quando action === 'set_temp'
  isActive: boolean;
  createdAt: string;
}

export type AutomationAction = 'turn_on' | 'turn_off' | 'set_temp';

// Log de execução de automação
export interface AutomationLog {
  id: string;
  ruleId: string;
  roomId: string;
  executedAt: string;       // ISO 8601
  action: AutomationAction;
  success: boolean;
}

// Preferências visuais do usuário
export interface ThemePreferences {
  mode: 'light' | 'dark';
  backgroundColor: string;  // hex, ex: '#1a1a2e'
  backgroundOpacity: number; // 0–100
}

// Estado de indicador visual
export type IndicatorStatus = 'ok' | 'warning' | 'critical';
// ok      → temperatura dentro do intervalo ideal
// warning → fora do ideal em até 3°C
// critical→ fora do ideal em mais de 3°C
```

### Dados Mockados (`src/services/mockData.ts`)

O arquivo exporta arrays estáticos de `Room`, `DeviceState`, `TemperatureReading[]` (24 leituras por sala) e `AutomationRule[]`, além de um usuário de teste com 2FA desabilitado por padrão.

---

## Fluxos de Navegação

```mermaid
flowchart TD
    A["/"] --> B{Autenticado?}
    B -- Não --> C["/login"]
    B -- Sim --> D["/dashboard"]
    C --> E{2FA habilitado?}
    E -- Sim --> F["/2fa"]
    E -- Não --> D
    F --> D
    C --> G["/register"]
    G --> C
    D --> H["/rooms"]
    D --> I["/rooms/[id]"]
    I --> J["/rooms/[id]/automations"]
    D --> K["/settings"]
    H --> L["/rooms/new"]
```

---

## Propriedades de Correção

*Uma propriedade é uma característica ou comportamento que deve ser verdadeiro em todas as execuções válidas de um sistema — essencialmente, uma declaração formal sobre o que o sistema deve fazer. Propriedades servem como ponte entre especificações legíveis por humanos e garantias de correção verificáveis por máquina.*

### Propriedade 1: Indicador visual reflete corretamente o desvio de temperatura

*Para qualquer* sala com intervalo ideal definido e qualquer leitura de temperatura atual, a função que calcula o `IndicatorStatus` deve retornar `'ok'` quando a temperatura estiver dentro do intervalo, `'warning'` quando o desvio for de até 3°C e `'critical'` quando o desvio for superior a 3°C.

**Valida: Requisito 1.3**

---

### Propriedade 2: Temperatura alvo sempre dentro dos limites permitidos

*Para qualquer* comando de ajuste de temperatura enviado pelo usuário, o valor aceito pelo Controlador deve estar no intervalo fechado [16, 30]. Qualquer valor fora desse intervalo deve ser rejeitado.

**Valida: Requisito 3.3**

---

### Propriedade 3: Validação de intervalo de temperatura na automação

*Para qualquer* regra de automação com condição de faixa de temperatura, o valor mínimo deve ser estritamente menor que o valor máximo. Regras onde `tempMin >= tempMax` devem ser rejeitadas.

**Valida: Requisito 4.3**

---

### Propriedade 4: Validação de horário na automação

*Para qualquer* regra de automação com condição de horário onde início e fim são definidos, o horário de início deve ser anterior ao horário de fim. Regras onde `scheduleStart >= scheduleEnd` devem ser rejeitadas.

**Valida: Requisito 4.2**

---

### Propriedade 5: Nome de sala dentro dos limites de caracteres

*Para qualquer* string submetida como nome de sala, o sistema deve aceitar apenas strings com comprimento entre 2 e 50 caracteres (inclusive) e rejeitar todas as demais.

**Valida: Requisito 5.2**

---

### Propriedade 6: ID de dispositivo único por usuário

*Para qualquer* par de salas pertencentes ao mesmo usuário, os `deviceId` devem ser distintos. Tentativas de cadastrar uma sala com `deviceId` já existente para o mesmo usuário devem ser rejeitadas.

**Valida: Requisito 5.2, 5.3**

---

### Propriedade 7: Senha válida contém letras e números

*Para qualquer* string submetida como senha no cadastro, o sistema deve aceitar apenas strings com no mínimo 8 caracteres que contenham pelo menos uma letra e pelo menos um número, rejeitando todas as demais.

**Valida: Requisito 6.1**

---

### Propriedade 8: Preferências visuais persistem entre sessões (round-trip)

*Para qualquer* conjunto de preferências visuais (`ThemePreferences`) salvo pelo usuário, ao recarregar a aplicação as preferências recuperadas devem ser idênticas às salvas.

**Valida: Requisito 7.6**

---

### Propriedade 9: Opacidade dentro do intervalo permitido

*Para qualquer* valor de opacidade submetido pelo usuário, o sistema deve aceitar apenas valores inteiros no intervalo [0, 100] e rejeitar valores fora desse intervalo.

**Valida: Requisito 7.4**

---

### Propriedade 10: Polling atualiza dados sem recarregar a página

*Para qualquer* estado do dashboard com o polling ativo, após cada ciclo de atualização (≤ 30 s) os dados de temperatura e status de cada sala devem refletir os valores mais recentes sem que o componente raiz seja desmontado e remontado.

**Valida: Requisito 2.1, 2.4**

---

## Tratamento de Erros

| Cenário | Comportamento esperado |
|---|---|
| Comando remoto falha | Toast de erro descritivo; estado anterior do dispositivo mantido na UI |
| Conexão com fonte de dados interrompida | Banner de aviso "Dados podem estar desatualizados" |
| Cadastro de sala com `deviceId` duplicado | Mensagem de erro inline no campo |
| Login com credenciais inválidas | Mensagem genérica sem indicar qual campo está errado |
| Preferências visuais não carregadas | Tema claro com configurações padrão aplicadas |
| Upload de foto de perfil > 2 MB ou formato inválido | Mensagem de erro antes do envio |
| Regras de automação conflitantes | Aviso de conflito exibido no momento da criação |
| Temperatura alvo fora de [16, 30] | Campo bloqueado / mensagem de validação inline |

---

## Estratégia de Testes

### Abordagem Dual

A estratégia combina **testes unitários** e **testes baseados em propriedades (PBT)**, que são complementares:

- **Testes unitários**: exemplos concretos, casos de borda, condições de erro e integrações entre componentes.
- **Testes de propriedade**: validação universal das propriedades de correção listadas acima, com entradas geradas aleatoriamente.

### Biblioteca de PBT

**[fast-check](https://github.com/dubzzz/fast-check)** — biblioteca de property-based testing para TypeScript/JavaScript.

```bash
npm install --save-dev fast-check
```

### Configuração dos Testes de Propriedade

- Mínimo de **100 iterações** por teste de propriedade (padrão do fast-check).
- Cada teste deve referenciar a propriedade do design no comentário de cabeçalho.
- Formato da tag: `Feature: climatech, Property {N}: {texto da propriedade}`

### Exemplos de Testes de Propriedade

```typescript
// Feature: climatech, Property 1: Indicador visual reflete corretamente o desvio de temperatura
it('getIndicatorStatus retorna status correto para qualquer temperatura', () => {
  fc.assert(fc.property(
    fc.record({ idealTempMin: fc.integer(-10, 40), idealTempMax: fc.integer(-10, 40) })
      .filter(r => r.idealTempMin < r.idealTempMax),
    fc.float(-10, 50),
    ({ idealTempMin, idealTempMax }, currentTemp) => {
      const status = getIndicatorStatus(currentTemp, idealTempMin, idealTempMax);
      const deviation = Math.min(
        Math.abs(currentTemp - idealTempMin),
        Math.abs(currentTemp - idealTempMax),
        currentTemp >= idealTempMin && currentTemp <= idealTempMax ? 0 : Infinity
      );
      if (currentTemp >= idealTempMin && currentTemp <= idealTempMax) return status === 'ok';
      if (deviation <= 3) return status === 'warning';
      return status === 'critical';
    }
  ), { numRuns: 100 });
});

// Feature: climatech, Property 2: Temperatura alvo sempre dentro dos limites permitidos
it('setTargetTemp rejeita valores fora de [16, 30]', () => {
  fc.assert(fc.property(
    fc.oneof(fc.integer(-100, 15), fc.integer(31, 100)),
    (temp) => {
      expect(() => validateTargetTemp(temp)).toThrow();
    }
  ), { numRuns: 100 });
});

// Feature: climatech, Property 8: Preferências visuais persistem entre sessões
it('savePreferences / loadPreferences é round-trip', () => {
  fc.assert(fc.property(
    fc.record({
      mode: fc.constantFrom('light', 'dark'),
      backgroundColor: fc.hexaString({ minLength: 6, maxLength: 6 }).map(s => `#${s}`),
      backgroundOpacity: fc.integer(0, 100),
    }),
    (prefs) => {
      savePreferences(prefs);
      expect(loadPreferences()).toEqual(prefs);
    }
  ), { numRuns: 100 });
});
```

### Testes Unitários (exemplos concretos)

- Login com credenciais válidas → redirecionamento para `/dashboard`
- Login com credenciais inválidas → mensagem genérica de erro
- Dashboard sem salas cadastradas → exibição de `EmptyState`
- Exclusão de sala → modal de confirmação exibido antes da remoção
- Alternância de tema → classe CSS atualizada imediatamente sem reload
- Regras conflitantes → aviso exibido ao criar segunda regra

---

## Documento de Integração com Backend e Banco de Dados

### Visão Geral

Esta seção descreve como o front-end deverá se conectar ao backend quando a integração real for implementada. Todos os acessos a dados estão isolados em `src/services/`, facilitando a substituição dos mocks.

### Variáveis de Ambiente

```env
NEXT_PUBLIC_API_BASE_URL=https://api.climatech.app/v1
NEXT_PUBLIC_WS_URL=wss://ws.climatech.app
NEXT_PUBLIC_UPLOAD_MAX_SIZE_MB=2
```

### Estratégia de Autenticação

- **JWT (JSON Web Token)**: o token de acesso é armazenado em memória (não em `localStorage`) para mitigar XSS. O refresh token é armazenado em cookie `HttpOnly`.
- **Fluxo de renovação**: quando o access token expira (ex: 15 min), o cliente faz `POST /auth/refresh` com o refresh token para obter um novo par de tokens.
- **2FA**: após validação de e-mail/senha, se 2FA estiver habilitado, o backend retorna `{ status: 'requires_2fa', tempToken }`. O front-end envia o `Token_2FA` junto com o `tempToken` para `POST /auth/2fa/verify`.

### Comunicação em Tempo Real

**Protocolo recomendado: WebSocket**

- Endpoint: `wss://ws.climatech.app/rooms/{roomId}`
- O cliente se inscreve em atualizações de uma sala ao abrir a página de detalhes.
- Mensagem recebida: `{ type: 'device_update', payload: DeviceState }`
- Fallback: Server-Sent Events (`GET /rooms/{roomId}/stream`) para ambientes que bloqueiam WebSocket.
- No front-end atual (mock), o `usePolling` hook simula esse comportamento com `setInterval` de 30 s.

### Endpoints de API REST

#### Autenticação

| Método | URL | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastro de novo usuário |
| POST | `/auth/login` | Login com e-mail e senha |
| POST | `/auth/2fa/verify` | Verificação do Token_2FA |
| POST | `/auth/refresh` | Renovação do access token |
| POST | `/auth/logout` | Encerramento de sessão |
| POST | `/auth/password-reset/request` | Solicitar redefinição de senha |
| POST | `/auth/password-reset/confirm` | Confirmar nova senha com token |

#### Usuário / Conta

| Método | URL | Descrição |
|---|---|---|
| GET | `/users/me` | Dados do usuário autenticado |
| PATCH | `/users/me` | Atualizar nome ou e-mail |
| POST | `/users/me/avatar` | Upload de foto de perfil (multipart) |
| GET | `/users/me/preferences` | Carregar preferências visuais |
| PUT | `/users/me/preferences` | Salvar preferências visuais |
| POST | `/users/me/2fa/enable` | Habilitar 2FA |
| POST | `/users/me/2fa/disable` | Desabilitar 2FA |

#### Salas

| Método | URL | Descrição |
|---|---|---|
| GET | `/rooms` | Listar salas do usuário |
| POST | `/rooms` | Cadastrar nova sala |
| GET | `/rooms/{id}` | Detalhes de uma sala |
| PATCH | `/rooms/{id}` | Editar sala |
| DELETE | `/rooms/{id}` | Excluir sala |

#### Monitoramento

| Método | URL | Descrição |
|---|---|---|
| GET | `/rooms/{id}/state` | Estado atual do dispositivo |
| GET | `/rooms/{id}/history` | Histórico de temperatura (últimas 24 leituras) |

#### Controle de Dispositivos

| Método | URL | Descrição |
|---|---|---|
| POST | `/rooms/{id}/commands` | Enviar comando ao dispositivo |

Corpo da requisição:
```json
{
  "command": "set_power" | "set_temp" | "set_mode" | "set_fan_speed",
  "value": "on" | "off" | 22 | "cool" | "medium"
}
```

#### Automação

| Método | URL | Descrição |
|---|---|---|
| GET | `/rooms/{id}/rules` | Listar regras de uma sala |
| POST | `/rooms/{id}/rules` | Criar regra |
| PATCH | `/rooms/{id}/rules/{ruleId}` | Editar regra |
| DELETE | `/rooms/{id}/rules/{ruleId}` | Excluir regra |
| GET | `/rooms/{id}/rules/{ruleId}/logs` | Histórico de execuções |

### Modelo de Dados (Banco de Dados)

```mermaid
erDiagram
    USER {
        uuid id PK
        string name
        string email
        string password_hash
        string avatar_url
        boolean two_factor_enabled
        string two_factor_secret
        timestamp created_at
    }
    THEME_PREFERENCES {
        uuid id PK
        uuid user_id FK
        string mode
        string background_color
        int background_opacity
        timestamp updated_at
    }
    ROOM {
        uuid id PK
        uuid user_id FK
        string name
        string device_id
        string location
        float ideal_temp_min
        float ideal_temp_max
        timestamp created_at
    }
    DEVICE_STATE {
        uuid id PK
        uuid room_id FK
        float current_temp
        float target_temp
        boolean is_on
        string mode
        string fan_speed
        timestamp last_updated
    }
    TEMPERATURE_READING {
        uuid id PK
        uuid room_id FK
        float temp
        timestamp recorded_at
    }
    AUTOMATION_RULE {
        uuid id PK
        uuid room_id FK
        string name
        string condition_type
        string schedule_start
        string schedule_end
        float temp_min
        float temp_max
        string action
        float target_temp
        boolean is_active
        timestamp created_at
    }
    AUTOMATION_LOG {
        uuid id PK
        uuid rule_id FK
        uuid room_id FK
        string action
        boolean success
        timestamp executed_at
    }

    USER ||--o{ ROOM : "possui"
    USER ||--o| THEME_PREFERENCES : "tem"
    ROOM ||--o| DEVICE_STATE : "tem"
    ROOM ||--o{ TEMPERATURE_READING : "registra"
    ROOM ||--o{ AUTOMATION_RULE : "tem"
    AUTOMATION_RULE ||--o{ AUTOMATION_LOG : "gera"
```

### Substituição dos Dados Mockados

Ao integrar com o backend real, os seguintes arquivos e módulos precisarão ser alterados:

| Arquivo Mock | Substituição |
|---|---|
| `src/services/mockData.ts` | Remover; dados virão da API |
| `src/services/authService.ts` | Implementar chamadas para `/auth/*` |
| `src/services/roomService.ts` | Implementar chamadas para `/rooms/*` |
| `src/services/deviceService.ts` | Implementar chamadas para `/rooms/{id}/commands` e `/rooms/{id}/state` |
| `src/services/automationService.ts` | Implementar chamadas para `/rooms/{id}/rules` |
| `src/hooks/usePolling.ts` | Substituir por hook WebSocket (`useWebSocket`) |
| `src/contexts/AuthContext.tsx` | Integrar com JWT real e refresh token |
| `src/contexts/RoomsContext.tsx` | Buscar dados via `roomService` real |

