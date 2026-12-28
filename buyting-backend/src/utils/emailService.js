import nodemailer from 'nodemailer';

/**
 * Create a nodemailer transporter
 */
const createTransporter = () => {
    return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

/**
 * Generate a random OTP
 * @param {number} length - Length of OTP
 * @returns {string} - Generated OTP
 */
export const generateOTP = (length = 6) => {
    const digits = '0123456789';
    let OTP = '';
    for (let i = 0; i < length; i++) {
        OTP += digits[Math.floor(Math.random() * 10)];
    }
    return OTP;
};

/**
 * Send OTP email for verification
 * @param {string} email - Recipient email
 * @param {string} otp - OTP to send
 * @param {string} name - Recipient name
 * @returns {Promise<boolean>} - Success status
 */
export const sendOTPEmail = async (email, otp, name) => {
    try {
        const transporter = createTransporter();
        // 2. Define the email payload
        const mailOptions = {
            from: `"Buyting" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Verify Your Account",
            html: `
                <h2>Welcome, ${name}!</h2>
                <p>Your account verification code is: <strong>${otp}</strong></p>
                <p>This code will expire in 10 minutes.</p>
            `
        };

        // 3. Send the email via SMTP
        await transporter.sendMail(mailOptions);
        return true; 
    } catch (error) {
        console.error("SMTP Error:", error);
        return false; // This triggers your [DEV MODE] console.warn fallback!
    }
};

/**
 * Send welcome email after successful registration
 * @param {string} email - Recipient email
 * @param {string} name - Recipient name
 * @returns {Promise<boolean>} - Success status
 */
export const sendWelcomeEmail = async (email, name) => {
    try {
        const transporter = createTransporter();
        
        const mailOptions = {
            from: `"Buyting" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Welcome to Buyting!',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
                    <h2 style="color: #333;">Welcome, ${name || 'there'}!</h2>
                    <p>Thank you for joining Buyting. We're excited to have you as part of our community!</p>
                    <p>You can now browse our catalog of customized gifts and place orders.</p>
                    <p>If you have any questions or need assistance, feel free to contact our support team by replying to this email.</p>
                    <p>Best regards,<br>Buyting Team</p>
                </div>
            `
        };
        
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending welcome email:', error);
        return false;
    }
}; 