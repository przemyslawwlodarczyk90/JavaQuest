"""Wspólne dla labów rozdziału 36: lokalny model językowy i model osadzeń (embeddings) przez llama-server.

Zmienna LAB_LLM wskazuje katalog z plikami:
  Qwen3-4B-Q4_K_M.gguf (Apache 2.0)        https://huggingface.co/Qwen/Qwen3-4B-GGUF
  emb.gguf = Qwen3-Embedding-0.6B-Q8_0     https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF
  bin/ = llama.cpp b13504                  https://github.com/ggml-org/llama.cpp/releases
Serwery słuchają tylko na 127.0.0.1. Inny model, wersja lub karta graficzna mogą dać inne wyniki.
"""
import json, math, os, subprocess, sys, time, urllib.request
from pathlib import Path

LLM = Path(os.environ.get('LAB_LLM', 'llm'))
CZAT, OSADZ = 18085, 18086
_procesy = []


def zapytaj(port, sciezka, dane=None):
    z = urllib.request.Request(f'http://127.0.0.1:{port}{sciezka}', json.dumps(dane).encode() if dane is not None else None, {'Content-Type': 'application/json'})
    with urllib.request.urlopen(z, timeout=120) as r:
        return json.loads(r.read())


def start(czat=True, osadzenia=False, dodatkowe=()):
    exe = str(LLM / 'bin' / ('llama-server.exe' if os.name == 'nt' else 'llama-server'))
    P = []
    if czat:
        P.append((CZAT, ['-m', str(LLM / 'Qwen3-4B-Q4_K_M.gguf'), '-c', '4096', '-ngl', '99', '--jinja', *dodatkowe]))
    if osadzenia:
        P.append((OSADZ, ['-m', str(LLM / 'emb.gguf'), '-c', '2048', '-ngl', '0', '--embedding', '--pooling', 'last']))
    for port, a in P:
        _procesy.append(subprocess.Popen([exe, *a, '--host', '127.0.0.1', '--port', str(port), '-np', '1', '--no-webui'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
    for port, _ in P:
        for _ in range(160):
            try:
                if zapytaj(port, '/health')['status'] == 'ok':
                    break
            except (OSError, KeyError):
                time.sleep(0.5)
        else:
            stop()
            sys.exit('llama-server nie wystartował')


def stop():
    for p in _procesy:
        p.kill()
        p.wait()
    _procesy.clear()


def czat(wiadomosci, maks=200, **opcje):
    """Zwraca pełną odpowiedź; temperatura 0, bez trybu „myślenia”."""
    d = {'messages': wiadomosci, 'temperature': 0, 'seed': 1, 'max_tokens': maks, 'cache_prompt': False, 'chat_template_kwargs': {'enable_thinking': False}} | opcje
    return zapytaj(CZAT, '/v1/chat/completions', d)


def tekst(system, uzytkownik, maks=200, **opcje):
    w = ([{'role': 'system', 'content': system}] if system else []) + [{'role': 'user', 'content': uzytkownik}]
    return czat(w, maks, **opcje)['choices'][0]['message']['content'].strip()


def osadz(teksty, pytanie=False):
    """Wektory o długości 1. Model zaleca krótką instrukcję tylko dla pytań."""
    t = [('Instruct: Given a question, retrieve passages that answer it\nQuery: ' + x if pytanie else x) for x in teksty]
    W = [d['embedding'] for d in zapytaj(OSADZ, '/v1/embeddings', {'input': t})['data']]
    return [[a / n for a in v] for v in W for n in [math.sqrt(sum(a * a for a in v))]]


podobienstwo = lambda a, b: sum(x * y for x, y in zip(a, b))
