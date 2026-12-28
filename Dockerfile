FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
RUN echo $'\ninclude /etc/nginx/mime.types;\ntypes {\n    application/javascript js mjs jsx;\n}' > /tmp/mime.override \
 && sed -i '/http {/r /tmp/mime.override' /etc/nginx/nginx.conf
RUN sed -i 's/try_files \$uri \$uri\/ =404;/try_files \$uri \$uri\/ \/index.html;/g' /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
