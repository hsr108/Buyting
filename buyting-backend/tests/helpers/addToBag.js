import { call } from "./call.js";

export const addToBag = (token, productId, quantity) =>
    call("POST", "/user/cart", { token, body: { productId, quantity } });
