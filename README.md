# Legal FAQ Q&A Webapp with AI

Answers legal questions using retrieval-augmented generation over a dataset of 80 US legal FAQs (built for work product assignment).

## Contents

- [Quick start](#quick-start)
- [Architecture](#architecture)
- [Design decisions](#design-decisions)
- [Multi-turn conversation](#multi-turn-conversation)
- [Approach to the problem](#approach-to-the-problem)
- [Vector storage approach](#vector-storage-approach)
- [AI tool usage](#ai-tool-usage)

## Quick start

### Requirements

- Docker Desktop (or Docker Engine + Docker Compose v2)
- An OpenAI API key

### Run it

1. Clone the repo and `cd` into it.

2. Create a `.env` file at the project root:

`OPENAI_API_KEY=sk-...`

3. Build and start:

```bash
docker compose up --build
```

4. Open `http://localhost:5173` in your browser.

   The backend is at `http://localhost:8000` if you want to hit the API directly.

### What happens on first run

The backend container:

1. Creates the SQLite schema
2. Seeds 80 FAQs from `data/legal_faqs.json` into SQLite
3. Initializes a persistent Chroma collection
4. Generates OpenAI embeddings for each FAQ and stores them in Chroma

The first startup makes an OpenAI call to embed the FAQs (minimal usage costs). Subsequent restarts skip seeding and embedding.

### How to use the app

Open the app, ask a legal question. Example: "Can I terminate my apartment lease early?"

Click **Logs** in the header to see every query and response.

## Architecture

### Stack

- **Backend:** Python 3.12, FastAPI, uv for dependency management
- **Frontend:** React 19, TypeScript, Vite, Tailwind v4, React Router, TanStack Table
- **Vector store:** Chroma (persistent, cosine similarity)
- **Relational store:** SQLite
- **LLM:** OpenAI `gpt-4.1-mini`
- **Embeddings:** OpenAI `text-embedding-3-small`
- **Infra:** Docker Compose with named volumes for SQLite and Chroma persistence

### Layout

```
work-product-assignment/
├── backend/
│ ├── app/
│ │ ├── api/v1/ # FastAPI routes
│ │ ├── core/ # Settings
│ │ ├── db/ # SQLite schema and connection
│ │ ├── rag/ # Chroma client, retriever, generator, rewriter, ingestor
│ │ ├── schemas/ # Pydantic request/response models
│ │ └── services/ # FAQ seeding from JSON
│ └── pyproject.toml
├── frontend/
│ └── src/
│ ├── components/ # Header, ChatInput, ChatMessage, SourceCard, LogsTable
│ ├── pages/ # ChatPage, LogsPage
│ └── lib/ # API client, shared types
├── data/legal_faqs.json # Source dataset, 80 entries across 8 categories
└── docker-compose.yml
```

### Request flow

When a user submits a question:

1. Frontend sends `POST /api/v1/ask` with the question and recent conversation history
2. If history exists, the rewriter reformulates the question into a standalone query
3. The reformulated query is embedded via OpenAI
4. Chroma returns the top 2 matches by cosine similarity
5. Matches below a 0.4 similarity threshold are discarded
6. If no matches survive, the system returns a hardcoded "no information" response with no LLM call
7. Otherwise, the generator calls `gpt-4.1-mini` with the retrieved FAQs as grounded context
8. The question, answer, and retrieved FAQ IDs are written to `query_logs`
9. The response includes the answer, the source FAQs (ID, title, category, match score), and the rewritten query when applicable

### Endpoints

- `GET  /api/v1/health` — readiness check
- `POST /api/v1/ask` — submit a question, returns answer and sources
- `GET  /api/v1/logs` — list all past queries with timestamps and retrieved FAQ IDs

## Design decisions

**SQLite as FAQ store, Chroma as derived index.** FAQs live in SQLite as the source of truth. Chroma holds embeddings for retrieval and can be rebuilt from SQLite if needed.

**Surrogate integer primary key plus human-readable identifier.** The `faqs` table uses an integer `id` for internal joins and a `faq_id` text column (`FAQ-001` format) for external references. Chroma documents are keyed by `faq_id`. Logs reference `faq_id`.

**Embed question and answer concatenated, not just the question.** Each FAQ's embedded document is `question + "\n\n" + answer`. Category and title are stored in metadata but not embedded.

**Startup safe to run repeatedly.** SQLite seeding checks for existing rows before inserting. Chroma ingestion checks the collection count before embedding. Both checks log "skipping" to stdout.

**Named Docker volumes over bind mounts.** SQLite and Chroma data live in named volumes (`sqlite_data`, `chroma_data`) instead of `./storage/`.

## Multi-turn conversation

The spec describes single-turn RAG. I added follow-up handling on top as an extra.

### Pipeline

1. The frontend sends the current question plus the last 6 messages of conversation history
2. If history exists, a rewriter LLM call reformulates the question into a standalone query
3. The reformulated query is embedded and used for retrieval
4. The generator receives the conversation history plus the retrieved FAQs, and answers

### Cost and latency

Two LLM calls per follow-up (rewriter + generator). First questions skip the rewriter and only use one call. Conversation history is capped at 6 most recent messages.

### Topic shifts

The rewriter prompt allows topic shifts. It does so by returning the question unchanged if it's a new topic.

## Approach to the problem

The spec asks for a Q&A web app over a legal FAQ dataset using retrieval-augmented generation. The layers are as follows:

1. A SQLite FAQ store
2. A vector index built from the FAQs
3. A retrieval layer that finds relevant FAQs for a user's question
4. An LLM that generates an answer from the retrieved FAQs
5. A logging layer for past queries
6. A frontend with Chat and Logs interface

I began my approach with the backend and worked my way to the frontend.

## Vector storage approach

Chroma stores one document per FAQ. Each document is the question and answer concatenated with `\n\n`. The metadata includes the `faq_id`, category, title, question, and answer so retrieval results carry everything needed for display without a second SQLite lookup.

Embeddings come from OpenAI's `text-embedding-3-small`. Ingestion happens once on first startup. Subsequent startups skip ingestion if the collection has documents.

Chroma is configured for cosine similarity. The retriever filters out results below 0.4 to avoid passing weak matches to the LLM.

## AI tool usage

I used Claude (Anthropic) as a coding pair throughout the build. Specifically:

- Architecture and tradeoff analysis
- Generating the 80 FAQ entries in batches by category
- Component scaffolding for React and FastAPI, adjusted to match my conventions
- Debugging Docker, Tailwind v4 setup, and pydantic schema issues
- README structure and wording

All architectural decisions were made by me, as well as code structure, and conventions.
