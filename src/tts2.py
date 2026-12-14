import asyncio, json, os, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
TEXT = ("Capitán América: El Soldado del Invierno, Parte 2: el secreto que destruyó a Marvel desde adentro. "
"Siguiendo la memoria USB de Nick Fury, Steve y Natasha descubren un búnker secreto donde la mente digitalizada de Arnim Zola revela la verdad: "
"HYDRA nunca desapareció, creció como un parásito dentro de SHIELD durante 70 años y planea eliminar a millones de personas usando tres portaaviones gigantes. "
"Pero el golpe más duro llega en plena autopista: durante una emboscada brutal, la máscara del Soldado del Invierno cae y Steve descubre que el asesino es Bucky Barnes, "
"su mejor amigo de la infancia, a quien creía muerto y a quien HYDRA le borró la memoria para convertirlo en un arma. "
"Con ayuda de Sam Wilson, Falcon, Steve logra destruir los portaaviones desde adentro, derribando por completo a SHIELD. "
"Al final, Bucky salva a Steve de morir ahogado antes de desaparecer en las sombras, iniciando el camino que lo llevaría años después a liderar a los Thunderbolts en Avengers: Doomsday. "
"¿Cuál película de Marvel quieres que resumamos ahora en 2 partes? Porque...")
async def main():
    c = edge_tts.Communicate(TEXT, "es-MX-JorgeNeural", rate="+15%", pitch="-2Hz", boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
    words=[]
    with open("build2/voz_raw.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": words.append({"t":ch["offset"]/1e7,"d":ch["duration"]/1e7,"w":ch["text"]})
    json.dump(words, open("build2/words_raw.json","w"), ensure_ascii=False)
    print(len(words), words[-1])
asyncio.run(main())
