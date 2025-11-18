FROM node
WORKDIR /app
COPY ./express-app/ .
RUN npm install
CMD ["npm", "run", "dev"]
