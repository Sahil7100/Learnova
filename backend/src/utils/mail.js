import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const getTransporter = () => nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: Number(process.env.MAILTRAP_SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.MAILTRAP_SMTP_USER,
        pass: process.env.MAILTRAP_SMTP_PASS,
    }
})

const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Learnova",
            link: process.env.FRONTEND_URL || "http://localhost:5173",
        },
    });

    const emailText = mailGenerator.generatePlaintext(options.mailgenContent)

    const emailHtml = mailGenerator.generate(options.mailgenContent)


    const mail = {
        from: `"Learnova" <${process.env.MAIL_FROM}>`,
        to: options.email,
        subject: options.subject,
        text: emailText,
        html: emailHtml,
    }

    const transporter = getTransporter()

    try {
        return await transporter.sendMail(mail)
    } catch (error) {
        console.error("Email sending failed:", error);
        throw error;
    }

}

const emailVerificationMailgenContent = (username, verificationUrl) => {
    return {
        body: {
            name: username,
            intro: "Welcome to Learnova — A NEW WAY TO LEARN. We're excited to have you onboard.",
            action: {
                instructions: "To verify your email address, please click the button below:",
                button: {
                    color: "#22C55E",
                    text: "Verify Email",
                    link: verificationUrl,
                },
            },
            outro: [
                `If the button doesn't work, copy and paste this link into your browser: ${verificationUrl}`,
                "Need help or have questions? Just reply to this email — we'd love to help."
            ],
        }
    };
};

const forgotPasswordMailgenContent = (username, passwordResetUrl) => {
    return {
        body: {
            name: username,
            intro: "We received a request to reset your account password.",
            action: {
                instructions: "Click the button below to reset your password:",
                button: {
                    color: "#3B82F6",
                    text: "Reset Password",
                    link: passwordResetUrl,
                },
            },
            outro: [
                `If the button doesn't work, copy and paste this link into your browser: ${passwordResetUrl}`,
                "If you did not request a password reset, you can safely ignore this email.",
                "Need help? Contact our support team anytime."
            ],
        }
    };
};

export { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail}