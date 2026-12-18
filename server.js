import Fastify from "fastify";
import dbConnector from './our-db-connector.js'
import routes from "./our-first-routes.js";

/**
 * @type {import('fastify').FastifyInstance} Instance of Fastify
 */

const fastify = Fastify({
    logger: true
});

fastify.register(dbConnector);
fastify.register(routes);

fastify.listen({port:3000, host: '0.0.0.0'}, 
    function(err, address){
        if(err){
            fastify.log.error(err);
            process.exit(1);
        }

        fastify.log.info(`server listening on ${address}`)
    }
)