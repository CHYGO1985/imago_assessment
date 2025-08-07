import express, { Application } from 'express';

import api from 'api';
import httpContext from 'express-http-context';
import consts from '@config/consts';
import httpLogger from 'common/utils/httpLogger';
import errorHandling from 'common/middlewares/errorHandling.middleware';
import uniqueReqId from 'common/middlewares/uniqueReqId.middleware';
import http404 from 'common/404/404.router';
import swaggerApiDocs from 'common/docs/swagger.router';

const app: Application = express();

app.use(httpContext.middleware);
app.use(httpLogger.successHandler);
app.use(httpLogger.errorHandler);
app.use(uniqueReqId);
app.use(express.json());
app.use(consts.API_ROOT_PATH, api);
app.use(swaggerApiDocs);
app.use(http404);

app.use(errorHandling);

export default app;
