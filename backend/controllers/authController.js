const dynamoService = require('../services/dynamoService');

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "Username and password required" });

        const user = await dynamoService.authUser(username, password);

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Exclude password from the returned object for security
        const { password: _, ...safeUser } = user;

        res.json({ success: true, user: safeUser });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

const snsService = require('../services/snsService');

exports.forgotPassword = async (req, res) => {
    try {
        const { username, email } = req.body;
        if (!username || !email) {
            return res.status(400).json({ error: "Username and email required" });
        }

        // Extremely simple verification: Make sure user exists in Mock/DB
        // For simplicity in this demo, if they provide a valid driverId, let's reset it.
        const mockUser = dynamoService.mockUsers.find(u => u.username === username);
        if (!mockUser && username !== 'admin') {
            // We might not know if they actually exist, but let's assume valid Drivers start with DRV
            if (!username.startsWith('DRV')) {
                return res.status(404).json({ error: "User not found" });
            }
        }

        // Generate a random temporary password
        const newPassword = Math.random().toString(36).slice(-8);

        const subject = `Password Reset: Smart Waste System`;
        const message = `
Hello ${username},

Your password has been reset.
Your new temporary password is: ${newPassword}

Please log in and keep this secure.
        `.trim();

        await snsService.sendEmail(email, subject, message);

        // Update database only after email succeeds or throws CONFIRMATION block
        await dynamoService.updateUserPassword(username, newPassword);

        res.json({ success: true, message: "Password reset complete. Please check your email for the new password." });
    } catch (e) {
        if (e.message === "CONFIRMATION_REQUIRED") {
            return res.status(202).json({ success: false, message: "Subscription link sent! Please check your inbox to confirm, then click Reset Password again." });
        } else if (e.message === "PENDING_CONFIRMATION") {
            return res.status(202).json({ success: false, message: "Awaiting confirmation. Please click the link in your email and then click Reset Password again." });
        }
        console.error("Forgot Password Error:", e);
        res.status(500).json({ error: e.message });
    }
};
