FROM node:22-slim
ENV NODE_ENV=production TZ=America/Mexico_City DB=/data/red.db
WORKDIR /app
COPY . .
RUN mkdir /data && chown node /data
USER node
VOLUME /data
EXPOSE 8080
CMD ["npm","start","--silent"]
