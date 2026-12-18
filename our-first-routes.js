
/**
 * Encapsulates the routes
 * @param {FastifyInstance} fastify  Encapsulated Fastify Instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */

async function routes(fastify, options) {
    const collection = fastify.mongo.db.collection('animals')

    const opts = {
        schema: {
            body: {
                type: 'object',
                properties: {
                    someKey: { type: 'string'},
                    someOtherKey: { type: 'number'}
                }
            }
        }
    }

    const optsH = {
        schema: {
            response: {
                200: {
                    type: 'object',
                    properties: {
                        hello: { type: 'string'}
                    }
                }
            }
        }
    }

    fastify.get('/', optsH, async (req, res) => {
        return { hello: 'world', world: 'terra' }
    });

    fastify.post('/', opts, async (req, res) => {
        return { hello: 'world' }
    });

    fastify.get('/animals', async (req, res) => {
        const result = await collection.find().toArray()
        if (result.length == 0) {
            throw new Error('No documents found')
        }
        return result
    });

    fastify.get('/animals/:animal', async (req, res) => {
        const result = await collection.findOne({ animal: req.params.animal })

        if (!result) {
            throw new Error('Invalid value')
        };

        return result;
    })

    const animalBodyJsonSchema = {
        type: 'object',
        required: ['animal'],
        properties: {
            animal: { type: 'string' },
        },
    }

    const schema = {
        body: animalBodyJsonSchema,
    };

    fastify.post('/animals', { schema }, async (req, res) => {
        const result = await collection.insertOne({ animal: req.body.animal });
        return result
    })
}

export default routes;
