/** @hidden */
export class WebhookUtils {
    public static encodePathSegment(value: unknown, parameterName: string): string {
        WebhookUtils.validatePathSegment(value, parameterName);
        return encodeURIComponent(encodeURIComponent(encodeURIComponent(value)));
    }

    public static encodeEntityPathSegment(value: unknown, parameterName: string): string {
        WebhookUtils.validatePathSegment(value, parameterName);
        // Protect literal percent text without tripling the encoding of ordinary characters.
        return encodeURIComponent(encodeURIComponent(value.replace(/%/g, "%25")));
    }

    private static validatePathSegment(
        value: unknown,
        parameterName: string
    ): asserts value is string {
        if (typeof value !== "string" || value.length === 0) {
            throw new Error(`${parameterName} must be a valid string.`);
        }

        // URL parsers normalize dot-only segments even when the dots are percent-encoded.
        if (
            value === "." ||
            value === ".." ||
            /[/\\?#]/.test(value) ||
            Array.from(value).some((character) => {
                const code = character.charCodeAt(0);
                return code < 32 || (code >= 127 && code <= 159);
            })
        ) {
            throw new Error(
                `${parameterName} must not be '.' or '..', or contain '/', '\\', '?', '#', or control characters.`
            );
        }
    }

    public static getReadEntityUrl(
        baseUrl: string,
        requiredQueryStrings: string,
        encodedEntityName: string,
        encodedEntityKey: string,
        taskHubName?: string,
        connectionName?: string
    ): string {
        let requestUrl = baseUrl + "/entities/" + encodedEntityName + "/" + encodedEntityKey + "?";

        const queryStrings: string[] = [];
        if (taskHubName) {
            queryStrings.push("taskHub=" + encodeURIComponent(taskHubName));
        }

        if (connectionName) {
            queryStrings.push("connection=" + encodeURIComponent(connectionName));
        }

        queryStrings.push(requiredQueryStrings);
        requestUrl += queryStrings.join("&");
        return requestUrl;
    }

    public static getSignalEntityUrl(
        baseUrl: string,
        requiredQueryStrings: string,
        encodedEntityName: string,
        encodedEntityKey: string,
        operationName?: string,
        taskHubName?: string,
        connectionName?: string
    ): string {
        let requestUrl = baseUrl + "/entities/" + encodedEntityName + "/" + encodedEntityKey + "?";

        const queryStrings: string[] = [];
        if (operationName) {
            queryStrings.push("op=" + encodeURIComponent(operationName));
        }

        if (taskHubName) {
            queryStrings.push("taskHub=" + encodeURIComponent(taskHubName));
        }

        if (connectionName) {
            queryStrings.push("connection=" + encodeURIComponent(connectionName));
        }

        queryStrings.push(requiredQueryStrings);
        requestUrl += queryStrings.join("&");
        return requestUrl;
    }
}
