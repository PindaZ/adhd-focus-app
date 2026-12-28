FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
RUN sed -i 's/listen       80;/listen       3001;/g' /etc/nginx/conf.d/default.conf
RUN sed -i 's/listen  \[::\]:80;/listen  \[::\]:3001;/g' /etc/nginx/conf.d/default.conf
RUN sed -i 's/try_files \$uri \$uri\/ =404;/try_files \$uri \$uri\/ \/index.html;/g' /etc/nginx/conf.d/default.conf
EXPOSE 3001
CMD ["nginx", "-g", "daemon off;"]
