import { call } from "./call.js";
import { createUser } from "./createUser.js";

export const ADDRESS = {
    label: "Home", street: "1 Road", city: "Rishra", state: "WB",
    postalCode: "712248", country: "India", isDefault: true
};

// A user with a delivery address, ready to order.
export const createBuyer = async (email) => {
    const token = await createUser(email);
    const { data } = await call("POST", "/user/addresses", { token, body: ADDRESS });
    return { token, addressId: data._id };
};
