#!/usr/bin/env python3
"""Monta edicoes/index.json a partir de todos os arquivos edicoes/AAAA-MM-DD.json.

Rode depois de criar uma edição nova:  python3 scripts/gerar-indice.py
Também confere os campos obrigatórios de cada artigo e para com erro se faltar algo.
"""
import json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PASTA = RAIZ / "edicoes"
AREAS = {"cinesiologia", "biomecanica", "fisiologia", "bioquimica"}
OBRIG = ["id", "area", "titulo", "original", "autores", "revista", "ano", "doi", "tipo",
         "nota", "nivel", "umaLinha", "porque", "ficha", "numeros", "secoes",
         "limitacoes", "aplicacao", "glossario", "perguntas", "minutos"]

edicoes, ids, erros = [], set(), []
for f in sorted(PASTA.glob("*.json")):
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}\.json", f.name):
        continue
    e = json.loads(f.read_text(encoding="utf-8"))
    if e.get("id") != f.stem:
        erros.append(f"{f.name}: id da edição deve ser {f.stem}")
    for a in e.get("artigos", []):
        for c in OBRIG:
            if c not in a:
                erros.append(f"{f.name} / {a.get('id')}: falta o campo {c}")
        if a.get("area") not in AREAS:
            erros.append(f"{f.name} / {a.get('id')}: área inválida {a.get('area')}")
        if a.get("id") in ids:
            erros.append(f"artigo repetido: {a.get('id')}")
        ids.add(a.get("id"))
    edicoes.append({
        "id": e["id"], "numero": e.get("numero"), "data": e.get("data", e["id"]),
        "titulo": e.get("titulo"), "chamada": e.get("chamada", ""),
        "dica": (e.get("dica") or {}).get("titulo", ""),
        "artigos": [{k: a.get(k) for k in ("id", "area", "titulo", "umaLinha", "nota", "nivel",
                                            "minutos", "revista", "ano", "doi", "tipo")}
                    for a in e.get("artigos", [])],
    })

if erros:
    print("\n".join(erros)); sys.exit(1)

edicoes.sort(key=lambda x: x["id"], reverse=True)
(PASTA / "index.json").write_text(
    json.dumps({"atualizado": edicoes[0]["id"] if edicoes else None, "edicoes": edicoes},
               ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"index.json: {len(edicoes)} edições, {len(ids)} artigos")
