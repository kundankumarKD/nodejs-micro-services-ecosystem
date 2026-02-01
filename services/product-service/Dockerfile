FROM node:18-alpine

WORKDIR /app

# Copy and install shared libraries first
COPY shared/logger /tmp/logger
COPY shared/error-handler /tmp/error-handler
COPY shared/service-registry /tmp/service-registry
COPY shared/monitoring /tmp/monitoring

RUN cd /tmp/logger && npm install --omit=dev && \
    cd /tmp/error-handler && npm install --omit=dev && \
    cd /tmp/service-registry && npm install --omit=dev && \
    cd /tmp/monitoring && npm install --omit=dev

# Copy service package files
COPY services/product-service/package*.json ./

# Remove workspace dependencies and install only external packages
RUN npm pkg delete dependencies.@microservices/logger && \
    npm pkg delete dependencies.@microservices/error-handler && \
    npm pkg delete dependencies.@microservices/service-registry && \
    npm pkg delete dependencies.@microservices/monitoring && \
    npm install --omit=dev

# Move shared libraries to node_modules
RUN mkdir -p /app/node_modules/@microservices && \
    mv /tmp/logger /app/node_modules/@microservices/ && \
    mv /tmp/error-handler /app/node_modules/@microservices/ && \
    mv /tmp/service-registry /app/node_modules/@microservices/ && \
    mv /tmp/monitoring /app/node_modules/@microservices/

# Copy service source code
COPY services/product-service .

EXPOSE 3002

CMD ["node", "src/index.js"]
