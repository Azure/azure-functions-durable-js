import { app } from "@azure/functions";
import * as df from "durable-functions";
import { EntityContext } from "durable-functions";

const entityName = "entityUrlProbe";
df.app.entity(entityName, (context: EntityContext<string>) => {
    // Store the key resolved by the host, not the key sent by the test client.
    context.df.setState(context.df.entityKey);
});

const clientInput = df.input.durableClient();
app.http("entityUrlRoundTrip", {
    methods: ["GET", "POST"],
    extraInputs: [clientInput],
    handler: async (request, context) => {
        const key = request.query.get("key");
        if (!key) {
            return { status: 400 };
        }

        const binding = context.extraInputs.get(clientInput) as { rpcBaseUrl?: string };
        if (!binding?.rpcBaseUrl) {
            throw new Error("The smoke test requires the local RPC endpoint to be enabled.");
        }
        if (request.query.get("transport") === "webhook") {
            context.extraInputs.set(clientInput, { ...binding, rpcBaseUrl: undefined });
        }

        const client = df.getClient(context);
        const id = new df.EntityId(entityName, key);
        if (request.method === "POST") {
            await client.signalEntity(id, "captureKey");
            return { status: 202 };
        }

        const state = await client.readEntityState<string>(id);
        return state.entityExists ? { jsonBody: state.entityState } : { status: 404 };
    },
});
