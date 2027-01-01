#!/usr/bin/env python3
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

SITUACOES = ["✅", "🟡", "🎯", "⬜", "➖"]
LINHA = re.compile(r"^\|\s*([A-Z]{3}-\d{2,3})\s*\|(.*)\|\s*$", re.M)
LINK = re.compile(r"\]\(([^)#\s]+)[^)]*\)")
IGNORAR = {"node_modules", ".build", "dist", "build", ".git", "__pycache__"}


def digital(caminho):
    return hashlib.sha256(caminho.read_bytes()).hexdigest()[:16]


def documentos(raiz):
    return [raiz / "feature-list.md", *sorted((raiz / "docs").rglob("*.md"))]


def codigo(raiz, pastas):
    achados = {}
    for pasta in pastas:
        base = raiz / pasta
        if not base.exists():
            sys.exit(f"pasta de código não existe: {base}")
        for arquivo in [base] if base.is_file() else sorted(base.rglob("*")):
            partes = arquivo.relative_to(raiz).parts
            if arquivo.is_file() and arquivo.name != ".DS_Store" and not IGNORAR & set(partes):
                achados[str(arquivo.relative_to(raiz))] = digital(arquivo)
    return achados


def conferir_documentos(raiz):
    erros, vistos, total = [], {}, dict.fromkeys(SITUACOES, 0)
    for doc in documentos(raiz):
        nome, texto = doc.relative_to(raiz), doc.read_text()
        for link in LINK.findall(texto):
            if "://" not in link and not (doc.parent / link).exists():
                erros.append(f"{nome}: link quebrado para {link}")
        for codigo_req, resto in LINHA.findall(texto):
            if codigo_req in vistos:
                erros.append(f"{nome}: {codigo_req} repetido (já está em {vistos[codigo_req]})")
            vistos[codigo_req] = nome
            situacao = next((s for celula in resto.split("|") for s in SITUACOES if celula.strip().startswith(s)), None)
            if situacao:
                total[situacao] += 1
            else:
                erros.append(f"{nome}: {codigo_req} sem situação ({' '.join(SITUACOES)})")
    if not vistos:
        erros.append("nenhum requisito encontrado")
    return erros, total


def mudancas(antes, agora):
    return sorted(c for c in antes.keys() | agora.keys() if antes.get(c) != agora.get(c))


def main():
    p = argparse.ArgumentParser(description="Confere se o mapa de requisitos está em dia com o código.")
    p.add_argument("projeto", type=Path)
    p.add_argument("--iniciar", nargs="+", metavar="PASTA")
    p.add_argument("--registrar", action="store_true")
    p.add_argument("--sem-mudanca", metavar="MOTIVO")
    a = p.parse_args()
    raiz = a.projeto.expanduser().resolve()
    registro = raiz / "docs" / "requisitos.json"
    if not (raiz / "feature-list.md").exists():
        sys.exit("falta o feature-list.md: comece mapeando os requisitos (skill /requisitos)")
    if a.iniciar and registro.exists():
        sys.exit("já iniciado; use --registrar")
    if not a.iniciar and not registro.exists():
        sys.exit("falta iniciar: conferir.py <projeto> --iniciar <pastas do código>")

    erros, total = conferir_documentos(raiz)
    salvo = {"pastas": a.iniciar, "codigo": {}, "documentos": {}} if a.iniciar else json.loads(registro.read_text())
    fontes = codigo(raiz, salvo["pastas"])
    docs = {str(d.relative_to(raiz)): digital(d) for d in documentos(raiz)}
    mudou = mudancas(salvo["codigo"], fontes)

    if a.registrar and mudou and docs == salvo["documentos"] and not (a.sem_mudanca or "").strip():
        erros.append("o código mudou e nenhum documento mudou: atualize os requisitos ou explique com --sem-mudanca")
    elif not a.iniciar and not a.registrar and mudou:
        erros.append("código mudou desde a última revisão dos requisitos:\n    " + "\n    ".join(mudou))

    if erros:
        print("Requisitos fora de dia:\n  " + "\n  ".join(erros))
        sys.exit(1)
    if a.iniciar or a.registrar:
        registro.parent.mkdir(exist_ok=True)
        novo = {"pastas": salvo["pastas"], "motivo": a.sem_mudanca, "codigo": fontes, "documentos": docs}
        registro.write_text(json.dumps(novo, ensure_ascii=False, indent=1) + "\n")
    print(f"Requisitos em dia: {sum(total.values())} ({', '.join(f'{s} {n}' for s, n in total.items() if n)})")


if __name__ == "__main__":
    main()
