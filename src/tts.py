import asyncio, json, os, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
TEXT = ("Esta es considerada por muchos la mejor película de todo Marvel, y si no la recuerdas bien antes de Avengers: Doomsday, "
"aquí tienes Capitán América: El Soldado del Invierno resumida en 2 partes. Parte 1: El enemigo está adentro. "
"Dos años después de la batalla de Nueva York, Steve Rogers trabaja para SHIELD, pero no confía en los planes secretos de vigilancia global de Nick Fury. "
"Todo estalla cuando Fury descubre que alguien bloqueó los archivos secretos de la agencia. "
"Esa misma noche, en plena calle, sufre una emboscada brutal dirigida por un asesino fantasma que nadie creía real: el Soldado del Invierno, "
"un hombre con un brazo metálico capaz de detener el escudo del Capitán América con una sola mano. "
"Fury logra escapar herido hasta el departamento de Steve, le entrega una memoria USB encriptada y le dice tres palabras antes de caer: no confíes en nadie. "
"Ahora Steve es declarado fugitivo por su propia agencia y solo cuenta con Natasha Romanoff para descubrir quién controla SHIELD desde las sombras. "
"Mira la Parte 2 para ver quién se esconde detrás de esa máscara. Porque...")
async def main():
    c = edge_tts.Communicate(TEXT, "es-MX-JorgeNeural", rate="+13%", pitch="-2Hz", boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
    words=[]
    with open("build/voz_raw.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary":
                words.append({"t":ch["offset"]/1e7,"d":ch["duration"]/1e7,"w":ch["text"]})
    json.dump(words, open("build/words_raw.json","w"), ensure_ascii=False, indent=0)
    print(len(words), words[-1])
asyncio.run(main())
