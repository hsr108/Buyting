import http from "k6/http";
import { check } from "k6";

// 50 people open product lists again and again, without a break between two pages.
export const options = {
    vus: 50,
    duration: __ENV.DURATION || "1m",
    thresholds: { checks: ["rate==1"] }
};

export default function () {
    const page = Math.floor(Math.random() * 10) + 1;
    const answer = http.get(`http://api:8000/api/v1/public/products?page=${page}&limit=12`, {
        // Every person has their own address, like on the live server, so the request limit counts them one by one.
        headers: { "CF-Connecting-IP": `10.0.0.${__VU}` },
        tags: { name: "product list" }
    });
    check(answer, { "got 12 products": (r) => r.status === 200 && r.json("data.products").length === 12 });
}
