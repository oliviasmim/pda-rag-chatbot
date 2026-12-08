// Cria o bot de exemplo e indexa os documentos de exemplos/ (usa os provedores do .env.local).
// npm run seed
import { readFileSync, readdirSync } from "node:fs";
import { criarBot, listarBots } from "../src/lib/rag/store";
import { ingerir } from "../src/lib/rag/ingest";
import { extrairArquivo } from "../src/lib/rag/extract";

const ID = "atendente-nuvemfibra";
const pular = process.argv.includes("--sem-injecao") ? /injecao/ : /^$/;
if (listarBots().some((b) => b.id === ID)) {
  console.log(`bot ${ID} já existe (apague data/rag.db para recomeçar)`);
  process.exit(0);
}
criarBot("Atendente NuvemFibra", "Você é o atendente virtual da NuvemFibra. Responda em português, curto e cordial.");
for (const f of readdirSync("exemplos").sort()) {
  if (pular.test(f) || f.startsWith(".")) continue;
  const fonte = await extrairArquivo(f, new Uint8Array(readFileSync(`exemplos/${f}`)));
  const r = await ingerir(ID, fonte, { onEvento: (e) => e.status !== "rodando" && console.log(`  ${f} · ${e.etapa}: ${e.status} ${e.detalhe ?? ""}`) });
  console.log(`✓ ${f}: ${r.chunks} chunks`);
}
