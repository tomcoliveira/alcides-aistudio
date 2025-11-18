import os, re, json, sys
from pathlib import Path
from datetime import datetime

ROOT = Path(os.environ.get("PROJ", str(Path.cwd()))).expanduser().resolve()
OUT_README = ROOT/"README_DEV_AISTUDIO.md"
OUT_JSON   = ROOT/"aistudio_audit.json"
OUT_TXT    = ROOT/"aistudio_findings.txt"

# ---------- helpers ----------
def read_text(p: Path):
    try:
        return p.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return ""

def glob_many(root: Path, patterns):
    files = []
    for pat in patterns:
        files.extend(root.rglob(pat))
    return files

def safe_json(p: Path):
    try:
        return json.loads(read_text(p))
    except Exception:
        return {}

def uniq(seq):
    s, out = set(), []
    for x in seq:
        if x not in s:
            s.add(x); out.append(x)
    return out

# ---------- scan ----------
files_ts = glob_many(ROOT, ["*.ts","*.tsx"])
files_cfg = [p for p in glob_many(ROOT, ["package.json","*.config.*","vite.config.*","vercel.json",".env","*.env.*","tsconfig.json",".gitignore"]) if p.is_file()]
files_other = glob_many(ROOT, ["*.md","*.sh","Dockerfile","docker-compose.yml"])

pkg = safe_json(ROOT/"package.json")
deps = sorted(set(list(pkg.get("dependencies",{}).keys()) + list(pkg.get("devDependencies",{}).keys())))
scripts = pkg.get("scripts",{})

# extract env var names used in code
ENV_RE = re.compile(r'process\.env\.([A-Z0-9_]+)|import\.meta\.env\.([A-Z0-9_]+)')
# crude API usage patterns
API_PATTERNS = {
    "fetch": r'\bfetch\s*\(',
    "axios": r'\baxios\.',
    "openai": r'\bOpenAI|openai|OPENAI_API_KEY',
    "gemini": r'\bGemini|@google/generative-ai|GOOGLE_API_KEY|GEMINI',
    "notion": r'\b@notionhq|NOTION_',
    "clickup": r'clickup|CLICKUP_',
    "supabase": r'\bsupabase|SUPABASE_',
    "vercel_ai": r'@vercel/ai|\bai sdk\b',
}
ENDPOINT_RE = re.compile(r'["\'](https?://[^"\'\s)]+)["\']')
DANGEROUS_RE = re.compile(r'\b(rm\s+-rf|diskutil\s+erase|curl\s+\S+\s*\|\s*(sh|bash)|eval\s*\(|sudo\s+|launchctl\s+load)\b', re.I)

env_used = []
apis_used = {k: False for k in API_PATTERNS}
endpoints = []
danger = []
imports = []

for f in files_ts:
    txt = read_text(f)
    if not txt: continue
    for m in ENV_RE.finditer(txt):
        env_used.append((m.group(1) or m.group(2)))
    for k, pat in API_PATTERNS.items():
        if re.search(pat, txt, re.I):
            apis_used[k] = True
    endpoints += ENDPOINT_RE.findall(txt)
    if DANGEROUS_RE.search(txt):
        danger.append(str(f))
    # imports
    imports += re.findall(r'from\s+["\']([^"\']+)["\']', txt)

env_used = sorted(set(env_used))
endpoints = sorted(set(endpoints))
imports = sorted(set(imports))

# collect env files present and their keys
env_files = [p for p in [ROOT/".env", ROOT/".env.local", ROOT/".env.development", ROOT/".env.production"] if p.exists()]
env_present = {}
for p in env_files:
    keys = []
    for line in read_text(p).splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k = line.split("=",1)[0].strip()
            if re.match(r"^[A-Z0-9_]+$", k): keys.append(k)
    env_present[str(p.name)] = sorted(set(keys))

# try Vercel config
vercel_cfg = safe_json(ROOT/"vercel.json")

# stack guess
stack = []
if "vite" in deps: stack.append("Vite")
if "@types/react" in deps or "react" in deps: stack.append("React")
if "@google/generative-ai" in deps: stack.append("Gemini SDK")
if "@vercel/ai" in deps: stack.append("Vercel AI SDK")
if "openai" in deps: stack.append("OpenAI SDK")
if "zustand" in deps: stack.append("Zustand")
if "fastapi" in deps: stack.append("FastAPI (provável backend externo)")
if "streamlit" in deps: stack.append("Streamlit (provável UI externa)")
if not stack: stack.append("React/Vite provável")

# classify findings and risks
findings = []
def add_f(level, msg): findings.append({"level": level, "msg": msg})

if env_used and not env_files:
    add_f("risk", f"Variáveis de ambiente usadas no código ({len(env_used)}), mas nenhum .env presente no projeto.")
if apis_used["gemini"] and not any(k for k in env_used if "GEMINI" in k or "GOOGLE" in k):
    add_f("warn", "Uso de Gemini SDK sem referência clara a GEMINI/GOOGLE_* no código.")
if apis_used["openai"] and not any(k for k in env_used if "OPENAI" in k):
    add_f("warn", "Uso de OpenAI SDK sem referência clara a OPENAI_* no código.")
if apis_used["notion"]:
    add_f("info", "Integração com Notion detectada.")
if apis_used["clickup"]:
    add_f("info", "Integração com ClickUp detectada.")
if apis_used["supabase"]:
    add_f("info", "Integração com Supabase detectada.")
if danger:
    add_f("risk", f"Comandos potencialmente destrutivos em arquivos: {len(danger)}")

# build dev commands
dev_cmds = []
if "dev" in scripts: dev_cmds.append("npm run dev")
if "build" in scripts: dev_cmds.append("npm run build")
if "start" in scripts: dev_cmds.append("npm run start")
if not dev_cmds:
    dev_cmds = ["npm install", "npm run dev (suposição)"]

audit = {
    "project_root": str(ROOT),
    "generated_at": datetime.utcnow().isoformat()+"Z",
    "files_count": {
        "ts_tsx": len(files_ts),
        "config": len(files_cfg),
        "other": len(files_other),
    },
    "stack_guess": stack,
    "dependencies": deps,
    "npm_scripts": scripts,
    "env_used_in_code": env_used,
    "env_files_present": env_present,
    "apis_used": apis_used,
    "endpoints_in_code": endpoints,
    "danger_matches": danger,
    "imports": imports[:200],
    "vercel_json": vercel_cfg or None,
    "recommended_dev_commands": dev_cmds,
    "findings": findings,
}

# write JSON
OUT_JSON.write_text(json.dumps(audit, indent=2), encoding="utf-8")

# write TXT findings
lines = []
for f in findings:
    lines.append(f"[{f['level'].upper()}] {f['msg']}")
OUT_TXT.write_text("\n".join(lines) if lines else "Sem achados críticos.", encoding="utf-8")

# write README
md = []
md.append(f"# ALCIDES AI STUDIO — DIAGNÓSTICO\n")
md.append(f"Gerado em: {audit['generated_at']}\n")
md.append("## STACK E DEPENDÊNCIAS\n")
md.append(f"- Stack estimada: {', '.join(stack)}")
md.append(f"- Dependências (parcial): {', '.join(deps[:40])}{' …' if len(deps)>40 else ''}\n")
md.append("## SCRIPTS NPM\n")
if scripts:
    for k,v in scripts.items():
        md.append(f"- `{k}`: `{v}`")
else:
    md.append("- Não há scripts definidos. Provável `npm run dev` via Vite.\n")
md.append("\n## VARIÁVEIS DE AMBIENTE\n")
if env_used:
    md.append(f"- Usadas no código: {', '.join(env_used)}")
else:
    md.append("- Não foi detectado uso explícito de process.env/import.meta.env.")
if env_present:
    md.append(f"- Arquivos .env presentes: {', '.join(env_present.keys())}")
    for fname, keys in env_present.items():
        md.append(f"  - {fname}: {', '.join(keys[:20])}{' …' if len(keys)>20 else ''}")
else:
    md.append("- Nenhum .env encontrado no diretório raiz do projeto.\n")
md.append("\n## INTEGRAÇÕES E CHAMADAS\n")
for k,used in apis_used.items():
    if used: md.append(f"- {k}: detectado")
if endpoints:
    md.append(f"- Endpoints literais no código ({len(endpoints)}):")
    for url in endpoints[:20]:
        md.append(f"  - {url}")
    if len(endpoints)>20: md.append("  - …")
else:
    md.append("- Nenhum endpoint literal identificado.\n")
md.append("\n## SINAIS PERIGOSOS\n")
if danger:
    md.append(f"- Arquivos com comandos potencialmente perigosos: {len(danger)}")
    for p in danger[:20]:
        md.append(f"  - {p}")
    if len(danger)>20: md.append("  - …")
else:
    md.append("- Nada suspeito detectado em comandos de sistema.")
md.append("\n## IMPORTS (amostra)\n")
md.append(", ".join(imports[:40]) + (" …" if len(imports)>40 else ""))
md.append("\n## COMO RODAR (SUGESTÃO)\n")
md.append("```bash")
md.append("npm install")
for c in dev_cmds:
    md.append(c)
md.append("```")
md.append("\n## RECOMENDAÇÕES\n")
md.append("- Mover segredos para Keychain ou variables de ambiente na Vercel.")
md.append("- Conferir `.env.local` e garantir que não esteja versionado.")
md.append("- Validar rotas e endpoints antes de deploy.")
md.append("- Se houver integração com memória local, isolar dados sensíveis.\n")

OUT_README.write_text("\n".join(md), encoding="utf-8")

print(f"[ok] JSON: {OUT_JSON}")
print(f"[ok] README: {OUT_README}")
print(f"[ok] Findings: {OUT_TXT}")
