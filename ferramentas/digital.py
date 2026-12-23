"""A impressão digital didática de quatro sinais, igual à de js/jogo/logica.js (o CI compara as duas)."""
M = 0xFFFFFFFF


def digital(texto):
    x = 0x811C9DC5
    for b in str(texto).encode("utf-8"):
        x = ((x ^ b) * 0x01000193) & M
    x = ((x ^ (x >> 16)) * 0x85EBCA6B) & M
    x = ((x ^ (x >> 13)) * 0xC2B2AE35) & M
    x ^= x >> 16
    return f"{((x >> 16) ^ x) & 0xFFFF:04X}"


def texto_bloco(n, conteudo, anterior, tentativa=None):
    return "|".join(str(p) for p in ([n, conteudo, anterior] + ([] if tentativa is None else [tentativa])))
