<div align="center">

 <img src="./docs/logo.png" alt="PocketDock">

  # PocketDock

  Uma plataforma para provisionar e gerenciar instâncias PocketBase isoladas sob demanda.

  ![GitHub repo size](https://img.shields.io/github/repo-size/diegoarauj0/pocketdock-web?style=for-the-badge)
  ![GitHub License](https://img.shields.io/github/license/diegoarauj0/pocketdock-web?style=for-the-badge)
  ![GitHub package.json version](https://img.shields.io/github/v/tag/diegoarauj0/pocketdock-web?style=for-the-badge)

  ![NodeJS](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
  ![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
  ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge\&logo=vite\&logoColor=white)
  [![Nest](https://img.shields.io/badge/Nest.js-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)](#)
  [![React](https://img.shields.io/badge/React-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)](#)
  [![Postgres](https://img.shields.io/badge/PostgreSQL-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)](#)
  [![Traefik](https://img.shields.io/badge/Traefik-%2324ACF2.svg?style=for-the-badge&logo=traefikproxy&logoColor=white)](#)

</div>

## Visão geral

PocketDock é uma plataforma web para criar e gerenciar instâncias PocketBase isoladas e sob demanda. Depois de se cadastrar, cada usuário pode provisionar seus próprios ambientes PocketBase em containers Docker, sem precisar configurar manualmente cada instância.
Cada instância recebe um superuser automaticamente e um subdomínio exclusivo. A plataforma também aplica limites de CPU, memória e quantidade de instâncias por usuário, além de permitir acompanhar o consumo de recursos em tempo real.
O provisionamento e a remoção são processados de forma assíncrona, com retentativas automáticas e status acompanhável pela interface. A aplicação também conta com autenticação, painel administrativo, configurações de interface, limitação de requisições e limpeza automática de dados expirados.

## Funcionalidades
- Cadastro e autenticação com e-mail e senha.
- Verificação de e-mail e recuperação de senha.
- Login com Google OAuth.
- Criação e gerenciamento de instâncias PocketBase isoladas.
- Criação automática de superuser em cada instância.
- Subdomínio exclusivo para cada instância.
- Limites configuráveis de CPU, memória e quantidade de instâncias por usuário.
- Monitoramento de CPU e memória em tempo real.
- Provisionamento e remoção assíncronos, com retentativas automáticas.
- Painel administrativo para gerenciamento de usuários, instâncias e sessões.
- Configurações de tema e idioma (`pt-BR` e `en`).
- Encerramento de todas as sessões e exclusão de conta.


<div align="center">

## Screenshots

<img src="./docs/home.png" alt="screenshot home" width=600 >

<img src="./docs/instances.png" alt="screenshot instances" width=600 >

<img src="./docs/instance.png" alt="screenshot instance" width=600 >

<img src="./docs/auth.png" alt="screenshot auth" width=600 >

</div>

## Tecnologias
- <img src="https://cdn.simpleicons.org/nestjs" alt="NestJS" height="15"/> **NestJS**  Framework utilizado para construir o backend e disponibilizar a API da aplicação.
- <img src="https://cdn.simpleicons.org/react" alt="react" height="15"/> **React /**  <img src="https://cdn.simpleicons.org/vite" alt="vite" height="15"/> **Vite** Base da aplicacao web, com carregamento rapido em desenvolvimento e build otimizado para producao.
- <img src="https://cdn.simpleicons.org/typescript" alt="TypeScript" height="15"/> **TypeScript** Linguagem utilizada em toda a aplicação, com tipagem estática para facilitar a manutenção.
- <img src="https://cdn.simpleicons.org/postgresql" alt="PostgreSQL" height="15"/> **PostgreSQL** Banco de dados relacional utilizado para persistir usuários, sessões e instâncias. Também dá suporte aos locks distribuídos e ao padrão outbox.
- <img src="https://cdn.simpleicons.org/typeorm" alt="TypeORM" height="15"/> **TypeORM** ORM utilizado para acesso e gerenciamento das migrations do banco de dados.
- <img src="https://cdn.simpleicons.org/docker" alt="Docker" height="15"/> **Docker** Utilizado para criar, executar e isolar os containers das instâncias PocketBase.
- <img src="https://cdn.simpleicons.org/traefikproxy" alt="Traefik" height="15"/> **Traefik** Reverse proxy responsável por descobrir os containers por meio dos labels e rotear as requisições para os subdomínios de cada instância.
- <img src="https://cdn.simpleicons.org/zod" alt="zod" height="15"/> **Zod** Validação e tipagem das variáveis de ambiente do servidor.
- <img src="https://cdn.simpleicons.org/i18next" alt="i18next" height="15"/> **i18next** Internacionalização do cliente, com suporte a `pt-BR` e `en`.

## Arquitetura

O projeto é dividido em duas aplicações principais e serviços de infraestrutura executados pelo Docker Compose:

| Serviço | Descrição |
| --- | --- |
| **client** | Frontend em React + Vite, responsável pela interface do usuário. |
| **server** | Backend em NestJS, responsável pela API e pelo gerenciamento dos containers. |
| **database** | PostgreSQL, utilizado como banco de dados da aplicação. |
| **traefik** | Reverse proxy que roteia as requisições para cada instância PocketBase. Ele descobre os containers pelos *labels* e resolve os subdomínios automaticamente, sem nenhuma intervenção do servidor. |

O backend utiliza o PostgreSQL para dois mecanismos importantes:

- **Locks** distribuídos: evitam operações concorrentes sobre a mesma instância e impedem que requisições simultâneas ultrapassem o limite de instâncias por usuário.
- **Outbox**: registra operações de criação e remoção para processamento assíncrono, com retentativas automáticas e atualização do status de cada instância.

O servidor não gerencia diretamente os domínios. Ao criar uma instância, ele adiciona os labels necessários ao container. O Traefik detecta esses containers por meio do provedor Docker e realiza o roteamento automaticamente.


## Pré-requisitos

Você pode executar o PocketDock de duas formas:

- **Docker (recomendado)** — apenas Docker e Docker Compose instalados.
- **Localmente** — Node.js, PostgreSQL, Docker e Git instalados.

### Docker (recomendado)

- Docker
- Docker Compose

> O PocketDock gerencia containers Docker, portanto o daemon do Docker precisa estar acessível pelo host (socket em `/var/run/docker.sock`).

### Execução local

- Node.js **v22** ou superior
- PostgreSQL (local ou hospedado)
- Docker (para provisionar as instâncias)
- Git

## Instalando o PocketDock

Clone o repositório e instale as dependências do servidor e do cliente:

```bash
# Clone o repositório
git clone https://github.com/diegoarauj0/pocketdock-web.git
cd pocketdock-web

# Configure o arquivo de ambiente
cp .env.example .env

# Instale o servidor
cd ./server
npm install

# Instale o cliente
cd ../client
npm install

cd ../
```

> 💡 Depois de instalar, configure as [variáveis de ambiente](#-variáveis-de-ambiente) antes de iniciar a aplicação.

## Variáveis de ambiente

As variáveis de ambiente são definidas no arquivo `.env` na raiz do projeto. Ele é consumido tanto pelo Docker Compose quanto pelos builds do servidor e do cliente.

O arquivo `.env.example` contém valores de exemplo e alguns valores públicos que podem ser expostos sem problemas.

Algumas variáveis possuem **valores padrão**, enquanto outras são **obrigatórias** para que o servidor funcione corretamente. Em produção, recomenda-se definir explicitamente as variáveis de infraestrutura, domínio e `SECRET` — este último evita que as sessões sejam invalidadas a cada reinício do servidor.

### Server

| Variável | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- |
| `PORT` | Não | `3000` | Porta em que a aplicação será iniciada. |
| `NODE_ENV` | Não | `development` | Ambiente de execução (`development` ou `production`). |
| `SECRET` | Não | aleatório | Segredo utilizado para assinar os tokens JWT. Recomendado em produção para manter as sessões válidas após reinícios. |
| `CORS_ORIGIN` | Não | `http://localhost:5173` | Origem permitida para as requisições CORS. |
| `TRUST_PROXY` | Não | `false` | Habilita o *trust proxy* quando a API está atrás de um proxy reverso. |
| `MAIL_STRATEGY_ID` | Não | `LOCAL` | Estratégia de envio de e-mail: `LOCAL` (logs) ou `RESEND` (API). |
| `RESEND_FROM` | Não | `onboarding@resend.dev` | Remetente dos e-mails enviados via Resend. |
| `RESEND_API_KEY` | Não | — | Chave da API do Resend. Obrigatória se `MAIL_STRATEGY_ID` for `RESEND`. |
| `POSTGRES_HOST` | Não | `localhost` | Host do servidor PostgreSQL. |
| `POSTGRES_PORT` | Não | `5432` | Porta do servidor PostgreSQL. |
| `POSTGRES_USER` | Não | `pocketdock` | Usuário do PostgreSQL. |
| `POSTGRES_PASSWORD` | Sim | — | Senha do usuário do PostgreSQL. |
| `POSTGRES_DB` | Não | `pocketdock` | Nome do banco de dados. |
| `OAUTH_SUCCESS_REDIRECT_URL` | Não | `http://localhost:5173` | URL de redirecionamento após o login via OAuth. |
| `GOOGLE_OAUTH_CLIENT_ID` | Não | — | Client ID da API do Google OAuth. |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Não | — | Client Secret da API do Google OAuth. |
| `GOOGLE_OAUTH_REDIRECT_URI` | Não | — | URI de redirecionamento do Google OAuth. |
| `LOG_CONTEXTS` | Não | `log,error` | Contextos de log habilitados. |
| `LOCK_DEFAULT_TIMEOUT_MS` | Não | `30000` | Timeout padrão dos locks distribuídos, em milissegundos. |
| `DOCKER_HOST` | Não | `unix:///var/run/docker.sock` | Endereço do daemon do Docker utilizado para gerenciar os containers. |
| `MAX_MEMORY_IN_MB` | Não | `512` | Limite de memória de cada instância, em MB. |
| `MAX_NANO_CPUS` | Não | `1000000000` | Limite de CPU de cada instância, em nano CPUs. |
| `MAX_INSTANCES_PER_USER` | Não | `3` | Número máximo de instâncias que cada usuário pode criar. |
| `INSTANCE_DOMAIN` | Não | `localhost` | Domínio base utilizado para os subdomínios das instâncias, Ex.: `<id>.localhost`. |
| `INSTANCE_PROTOCOL` | Não | `http` (dev) / `https` (prod) | Protocolo utilizado na URL pública das instâncias. |
| `INSTANCE_DATA_DIR` | Não | `instances` | Diretório onde os dados de cada instância são persistidos. Em produção deve apontar para um caminho absoluto acessível pelo host. |
| `BOOTSTRAP_ADMIN_EMAIL` | Não | — | Lista de e-mails separada por vírgulas que serão promovidos a administradores na inicialização. |
| `OBSERVE_APP_KEY` | Não | — | Chave de integração com o NestJS Observe. |
| `OBSERVE_APP_SECRET` | Não | — | Segredo de integração com o NestJS Observe. |

### Client

O cliente utiliza a variável `VITE_API_URL`, definida no arquivo `.env` da raiz do projeto, para saber qual é a URL da API em tempo de build.

| Variável | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- |
| `VITE_API_URL` | Não | `http://localhost:3000` | URL base da API do servidor. |

## ⚠️ Avisos importantes

Antes de iniciar o servidor, tenha em mente os seguintes comportamentos:

- **Imagem do PocketBase:** Ao inicializar, o backend verifica se a imagem `pocketdock/pocketbase` existe localmente. Caso ela não exista, o servidor faz o **build da imagem automaticamente**, o que pode levar alguns minutos na primeira execução. Esse build é feito apenas uma vez — nas inicializações seguintes, a imagem já existente é reaproveitada.

- **Rede dos containers:** Ao inicializar, o backend também verifica se a rede Docker `pocketdock-instances` existe. Caso não exista, ela é **criada automaticamente**. A rede é compartilhada entre todas as instâncias PocketBase e com o Traefik, permitindo o roteamento dos subdomínios.

- **Provisionamento assíncrono:** Ao criar uma instância, ela entra no status `pending` e o container é criado em segundo plano pelo padrão *outbox*, com retentativas automáticas. Esse processo pode levar alguns minutos. Se a criação falhar, a instância fica com status `failed` e pode ser removida para tentar novamente.

- **Limite de instâncias:** Cada usuário pode criar no máximo `MAX_INSTANCES_PER_USER` instâncias (padrão `3`). O limite é validado com lock distribuído para impedir que requisições concorrentes ultrapassem o valor configurado.

- **Isolamento dos containers:** As instâncias rodam com limites de CPU e memória, remoção de capabilities, `no-new-privileges` e limite de processos (`PidsLimit`).

- **Domínios e Traefik:** O servidor **não controla nem mexe nos domínios**. Ao criar uma instância, ele apenas adiciona os *labels* do Traefik no container (host do subdomínio, porta interna etc.). Quem resolve o roteamento é o próprio Traefik, que descobre os containers via Docker e encaminha as requisições de cada subdomínio para a instância correta — de forma 100% autônoma.

> ⚠️ Garanta que o daemon do Docker esteja acessível antes de iniciar o servidor. Sem acesso ao socket de `/var/run/docker.sock`, o backend não consegue provisionar a imagem e a rede, e a inicialização falha.

### Sem o Docker Compose

Os arquivos `docker-compose.dev.yml` e `docker-compose.prod.yml` já vêm com o Traefik **pré-configurado** (provedor Docker habilitado, lendo os *labels* dos containers na rede `pocketdock-instances`). Se você **não** iniciar o projeto pelos arquivos do Docker Compose, será necessário configurar um Traefik por conta própria para que o roteamento funcione:

- **Descobrir os *labels*:** configure o provedor Docker do Traefik com `--providers.docker=true` e `--providers.docker.exposedbydefault=false`, e informe a rede padrão onde ele deve procurar os containers:

  ```bash
  traefik --providers.docker=true \
    --providers.docker.exposedbydefault=false \
    --providers.docker.network=pocketdock-instances
  ```
- **Conectar à rede:** os containers das instâncias são criados na rede `pocketdock-instances`. O container do Traefik precisa estar conectado a essa mesma rede para alcançar as instâncias (configure também o `INSTANCE_DOMAIN` e o `INSTANCE_PROTOCOL` no `.env` de acordo com o domínio real utilizado).

## Executando o PocketDock

Após instalar as dependências e configurar as variáveis de ambiente, você pode executar o PocketDock utilizando Docker ou rodando os serviços localmente.

### Docker (recomendado)

O Docker é a forma recomendada de executar a aplicação, pois provisiona e configura automaticamente todos os serviços necessários de maneira isolada, incluindo o banco de dados e o Traefik.

#### Desenvolvimento

```bash
docker compose -f docker-compose.dev.yml up --build

```

#### Produção

```bash
docker compose -f docker-compose.prod.yml up --build

```

### Execução local

Para executar sem o auxílio do Docker, é necessário possuir uma instância ativa do PostgreSQL e um daemon do Docker acessível em sua máquina.

#### Backend

```bash
cd server
npm run start:dev

```

#### Frontend

```bash
cd client
npm run dev

```

## Comandos úteis

| Comando | Descrição |
| --- | --- |
| `docker compose -f docker-compose.dev.yml up --build` | Inicia o ambiente de desenvolvimento. |
| `docker compose -f docker-compose.dev.yml down` | Encerra o ambiente de desenvolvimento. |
| `docker compose -f docker-compose.dev.yml restart` | Reinicia os serviços do ambiente de desenvolvimento. |
| `docker compose -f docker-compose.dev.yml logs -f` | Exibe os logs em tempo real do ambiente de desenvolvimento. |
| `docker compose -f docker-compose.prod.yml up --build` | Inicia o ambiente de produção. |
| `docker compose -f docker-compose.prod.yml down` | Encerra o ambiente de produção. |
| `docker compose -f docker-compose.prod.yml restart` | Reinicia os serviços do ambiente de produção. |
| `docker compose -f docker-compose.prod.yml logs -f` | Exibe os logs em tempo real do ambiente de produção. |

Por padrão, após a inicialização:

- O **cliente** ficará disponível em `http://localhost:5173`.
- A **API** ficará disponível em `http://localhost:3000`.
- O **PostgreSQL** ficará disponível na porta `5432`.
- O **Traefik** (dashboard) ficará disponível em `http://localhost:8080` (apenas no ambiente de desenvolvimento).
- A documentação interativa da API (**Swagger**) ficará disponível em `http://localhost:3000/api/docs` (apenas no ambiente de desenvolvimento).

## Administração

Para conceder acesso administrativo, defina `BOOTSTRAP_ADMIN_EMAIL` com uma lista de e-mails separada por vírgulas. Na inicialização, usuários já cadastrados com esses e-mails são promovidos a administradores; novos cadastros com esses e-mails já são criados com acesso administrativo.

O painel administrativo permite:

- listar, buscar, promover e despromover usuários;
- excluir usuários e todas as suas instâncias;
- listar e excluir instâncias de qualquer usuário;
- listar e revogar sessões individuais ou todas as sessões de um usuário.

O último administrador não pode ser removido nem despromovido.

## Recursos

| Recurso | Descrição |
| --- | --- |
| **Autenticação** | Cadastro e login com e-mail e senha, verificação de e-mail, recuperação de senha e login via Google OAuth. |
| **Sessões seguras** | Access token JWT de curta duração e refresh token em cookie `httpOnly`, com rotação, revogação individual e revogação em massa. |
| **Instâncias PocketBase** | Criação de instâncias isoladas sob demanda, com imagem própria (`pocketdock/pocketbase`). |
| **Superuser automático** | Superuser criado automaticamente em cada instância, usando o e-mail do usuário. |
| **Subdomínios próprios** | Cada instância recebe um subdomínio exclusivo (`<id>.exemplo.com`), roteado pelo Traefik. |
| **Limites de recursos** | Limite de CPU, memória e quantidade de instâncias por usuário (`MAX_INSTANCES_PER_USER`). |
| **Monitoramento** | Acompanhamento do uso de CPU e memória de cada instância em tempo real. |
| **Gerenciamento** | Iniciar, parar e remover instâncias a qualquer momento. |
| **Provisionamento assíncrono** | Criação e remoção processadas via *outbox*, com retentativas e status (`pending`, `completed` e `failed`). |
| **Locks distribuídos** | Evitam operações concorrentes na mesma instância e criação acima do limite por usuário. |
| **Rate limiting** | Limite global e limites específicos por rota para conter abusos. |
| **Painel administrativo** | Gestão de usuários, instâncias e sessões, com promoção e despromoção de administradores. |
| **Configurações** | Seleção de tema e idioma (`pt-BR` e `en`), logout de todas as sessões e exclusão da conta. |
| **Limpeza automática** | Jobs agendados para remover sessões expiradas e códigos de verificação antigos. |

## Licença

Este projeto está sob a licença MIT [LICENSE](./LICENSE).
