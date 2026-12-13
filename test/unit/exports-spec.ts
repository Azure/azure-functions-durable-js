import { expect } from "chai";
import "mocha";
import * as df from "../../src";
import { RetryableTask } from "../../src/task/RetryableTask";
import { AtomicTask } from "../../src/task/AtomicTask";
import { NoOpTask } from "../../src/task/NoOpTask";
import { CallActivityAction } from "../../src/actions/CallActivityAction";

describe("Package exports", () => {
    describe("DurableError", () => {
        it("is exported as a runtime value", () => {
            expect(df.DurableError).to.be.a("function");
        });

        it("can be used as the right-hand side of instanceof", () => {
            const error = new df.DurableError("boom");
            expect(error).to.be.instanceOf(df.DurableError);
            expect(error).to.be.instanceOf(Error);
            expect(error.message).to.equal("boom");
        });

        it("matches errors thrown by the library itself", () => {
            const task = new RetryableTask(
                new AtomicTask(0, new CallActivityAction("Hello")),
                new df.RetryOptions(1000, 2)
            );
            let caught: unknown;
            try {
                task.trySetValue(new NoOpTask());
            } catch (e) {
                caught = e;
            }
            expect(caught).to.be.instanceOf(df.DurableError);
        });
    });
});
