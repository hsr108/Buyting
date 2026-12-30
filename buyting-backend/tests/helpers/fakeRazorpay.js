import { createServer } from "node:http";

// Plays Razorpay in the tests, so they need no real keys and no internet.
// "orders" and "refunds" keep what our API sent. "payments" is the money that customers paid.
export const startFakeRazorpay = () =>
    new Promise((resolve) => {
        const fake = { orders: [], payments: [], refunds: [], isDown: false };

        const answer = (method, path, body) => {
            const [, , kind, id, action] = path.split("/"); // for example /v1/payments/pay_1/refund
            if (kind === "orders" && method === "POST") {
                fake.orders.push(body);
                return { id: `order_test${fake.orders.length}` };
            }
            if (kind === "orders") return { items: fake.payments.filter((payment) => payment.order_id === id) };
            const payment = fake.payments.find((one) => one.id === id);
            if (action === "refund") {
                fake.refunds.push([id, body.amount]);
                payment.amount_refunded += body.amount;
            }
            return payment;
        };

        const server = createServer(async (req, res) => {
            let text = "";
            for await (const part of req) text += part;
            const result = fake.isDown ? null : answer(req.method, req.url, text && JSON.parse(text));
            res.writeHead(result ? 200 : 500, { "Content-Type": "application/json" });
            res.end(JSON.stringify(result ?? { error: { description: "Test: Razorpay is down" } }));
        });
        fake.stop = () => server.close();
        server.listen(8099, "127.0.0.1", () => resolve(fake));
    });
