"""Genera la voz en off con edge-tts y guarda los tiempos por palabra."""
import asyncio, json, sys
import os, certifi
certifi.where = lambda: os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")
import edge_tts

TEXT = ("Todo lo que debes saber antes de ver Avengers: Doomsday, Parte 3: los héroes que regresan para la guerra más grande del cine. "
"Con Doctor Doom amenazando con destruir las últimas tierras del multiverso, el universo ya no tiene un solo equipo, sino tres frentes distintos. "
"Primero, Sam Wilson, el nuevo Capitán América, intenta reunir a una nueva generación de Vengadores junto a Spider-Man, Doctor Strange y Thor. "
"Segundo, desde las sombras entran los Thunderbolts, un grupo de antihéroes liderado por Yelena Belova y Bucky Barnes, acompañados por Sentry, uno de los seres más poderosos jamás creados. "
"Y tercero, desde otro universo cruzan los X-Men clásicos, listos para defender su realidad cueste lo que cueste. "
"Todos estos mundos van a chocar en un mismo campo de batalla contra un enemigo que conoce cada debilidad de los Vengadores. "
"Ya estás listo para entrar al cine. Sígueme porque en los próximos videos resumimos en 2 partes cada película clave de Marvel. Porque...")

async def main(out_mp3, out_json):
    com = edge_tts.Communicate(TEXT, "es-MX-JorgeNeural", rate="+13%", pitch="-2Hz", boundary="WordBoundary",
                                proxy=os.environ.get("HTTPS_PROXY"))
    words = []
    with open(out_mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"text": ch["text"], "start": ch["offset"] / 1e7,
                              "end": (ch["offset"] + ch["duration"]) / 1e7})
    json.dump(words, open(out_json, "w"), ensure_ascii=False, indent=1)
    print(len(words), "palabras; última termina en", words[-1]["end"])

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
