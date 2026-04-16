FROM node:18-bullseye

# Instalar ffmpeg
RUN apt-get update && apt-get install -y ffmpeg

# Crear directorio app
WORKDIR /app

# Copiar archivos
COPY package*.json ./
RUN npm install

COPY . .

# Crear carpetas necesarias
RUN mkdir -p uploads outputs

# 🔥 Declarar volumen
VOLUME ["/app/outputs", "/app/uploads"]

# Exponer puerto
EXPOSE 3000

CMD ["node", "server.js"]