import http from "k6/http";
import { Counter } from "k6/metrics";

// 100 people order at the same moment. Only 10 items are left.
const buyers = JSON.parse(open("/data/buyers.json"));
const sold = new Counter("sold");
const refused = new Counter("refused");

export const options = {
    scenarios: { rush: { executor: "per-vu-iterations", vus: buyers.length, iterations: 1 } },
    thresholds: { sold: ["count==10"], refused: ["count==90"] }
};

export default function () {
    const { token, addressId, key } = buyers[__VU - 1];
    const answer = http.post(
        "http://api:8000/api/v1/user/orders",
        JSON.stringify({ shippingAddressId: addressId, paymentMethod: "cash_on_delivery" }),
        {
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "Idempotency-Key": key },
            responseCallback: http.expectedStatuses(201, 409) // 409: sold out. Anything else is a failure.
        }
    );
    if (answer.status === 201) sold.add(1);
    if (answer.status === 409) refused.add(1);
}
