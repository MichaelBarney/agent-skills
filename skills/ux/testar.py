#!/usr/bin/env python3
"""Roda os testes da /ux numa página HTML estática, num Chrome sem janela.

Uso: python3 testar.py <pagina.html> [--rodadas 25] [--semente 1] [--so icones|arrastar]
Sai com código 1 se algum teste falhar. Não instala nada: usa o Chrome ou Chromium da máquina.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile, threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CHROME_MAC = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def achar_chrome():
    if os.environ.get("CHROME_BIN"):
        return os.environ["CHROME_BIN"]
    if Path(CHROME_MAC).exists():
        return CHROME_MAC
    for nome in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        if shutil.which(nome):
            return shutil.which(nome)
    sys.exit("não achei o Chrome; indique o caminho em CHROME_BIN")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pagina")
    ap.add_argument("--rodadas", type=int, default=25)
    ap.add_argument("--semente", type=int, default=1)
    ap.add_argument("--so", choices=["icones", "arrastar"])
    a = ap.parse_args()
    pagina = Path(a.pagina).resolve()
    testes = ["executor.js"] + [f"{t}.test.js" for t in (["icones", "arrastar"] if not a.so else [a.so])]
    js = "\n".join((AQUI / "testes" / t).read_text() for t in testes)
    codigo = pagina.read_text()
    if "</body>" not in codigo:
        sys.exit("a página não tem </body>")
    # Cópia na mesma pasta, para capas e caminhos relativos funcionarem.
    copia = pagina.with_name(f".ux-teste-{os.getpid()}-{pagina.name}")
    recebido, chegou = [], threading.Event()

    class Receptor(BaseHTTPRequestHandler):
        def do_POST(self):
            recebido.append(self.rfile.read(int(self.headers["Content-Length"])).decode())
            self.send_response(204)
            self.end_headers()
            chegou.set()

        def log_message(self, *_):
            pass

    servidor = HTTPServer(("127.0.0.1", 0), Receptor)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    # Tempo real: com --virtual-time-budget, as animações do arrasto davam falha falsa.
    aviso = f"""new MutationObserver(() => fetch("http://127.0.0.1:{servidor.server_port}/", {{ method: "POST", mode: "no-cors",
      body: document.body.dataset.uxResultado }})).observe(document.body, {{ attributeFilter: ["data-ux-resultado"] }});"""
    copia.write_text(codigo.replace("</body>", f"<script>\n{js}\n{aviso}\n</script></body>", 1))
    chrome_aberto = None
    chrome = achar_chrome()
    sem_sandbox = ["--no-sandbox"] if sys.platform == "linux" and os.geteuid() == 0 else []
    perfil = tempfile.mkdtemp(prefix="ux-chrome-")
    try:
        chrome_aberto = subprocess.Popen(
            [chrome, *sem_sandbox, "--headless=new", "--disable-gpu", "--window-size=1300,1800",
             f"--user-data-dir={perfil}", f"{copia.as_uri()}?rodadas={a.rodadas}&semente={a.semente}"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        chegou.wait(300)
    finally:
        if chrome_aberto:
            chrome_aberto.terminate()
            try:
                chrome_aberto.wait(10)
            except subprocess.TimeoutExpired:
                chrome_aberto.kill()
        servidor.shutdown()
        copia.unlink(missing_ok=True)
        shutil.rmtree(perfil, ignore_errors=True)
    if not recebido:
        sys.exit("os testes não terminaram (a página travou ou não carregou)")
    r = json.loads(recebido[0])
    for rotulo, chave in (("ok     ", "ok"), ("aviso  ", "avisos"), ("FALHA  ", "falhas")):
        vistos = {}
        for x in r[chave]:
            vistos[x] = vistos.get(x, 0) + 1
        for x, n in vistos.items():
            print(rotulo, x + (f"  (×{n})" if n > 1 else ""))
    print(f"\n{len(r['falhas'])} falha(s), {len(r['avisos'])} aviso(s), {len(r['ok'])} ok")
    sys.exit(1 if r["falhas"] else 0)


if __name__ == "__main__":
    main()
