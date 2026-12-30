// Sends one email with Brevo over HTTPS, because free hosts block the normal email ports.
// Returns true when Brevo accepted it.
export const sendEmail = async (to, subject, htmlContent) => {
    try {
        if (!process.env.BREVO_API_KEY) throw new Error("BREVO_API_KEY is missing");
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
            body: JSON.stringify({
                sender: { name: "Buyting", email: process.env.EMAIL_FROM },
                to: [{ email: to }],
                subject,
                htmlContent
            }),
            signal: AbortSignal.timeout(10_000)
        });
        if (!response.ok) throw new Error(`Brevo answered ${response.status}: ${await response.text()}`);
        return true;
    } catch (error) {
        console.error("The email was not sent:", error.message);
        return false;
    }
};
