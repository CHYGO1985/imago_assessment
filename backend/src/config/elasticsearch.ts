// src/config/elasticsearch.ts
import { Client } from '@elastic/elasticsearch';
import config from './config';

const esClient = new Client({
  node: config.es.node,
  auth: {
    username: config.es.username,
    password: config.es.password,
  },
  tls: { rejectUnauthorized: false }, // ignore SSL errors
});

export default esClient;
