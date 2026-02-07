const EmailService = require("./services/email");
require("dotenv").config();

async function testEmail() {
  try {
    console.log("📧 Testing email service...");
    console.log("SMTP Configuration:");
    console.log("  Host:", process.env.SMTP_HOST);
    console.log("  Port:", process.env.SMTP_PORT);
    console.log("  User:", process.env.SMTP_USER);
    console.log("  Pass:", process.env.SMTP_PASS ? "***" + process.env.SMTP_PASS.slice(-4) : "NOT SET");
    console.log("  From:", process.env.EMAIL_FROM);
    console.log("");
    
    const testUser = {
      name: "Test User",
      email: "ADD YOUR EMAIL", // Send to your email
    };

    console.log("Sending welcome email to:", testUser.email);
    const result = await EmailService.sendWelcomeEmail(testUser);
    console.log("✅ Email sent successfully!");
    console.log("Result:", result);
  } catch (error) {
    console.error("❌ Email error:", error.message);
    if (error.response) {
      console.error("SMTP Response:", error.response);
    }
    console.error("Full error:", error);
  }
  process.exit(0);
}

testEmail();
