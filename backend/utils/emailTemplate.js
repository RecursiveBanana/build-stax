const getEmailTemplate = (content) => {
    const year = new Date().getFullYear();
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Buildstax Notification</title>
    <style>
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            background-color: #f1f5f9;
            color: #334155;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        .header {
            background-color: #0f172a;
            padding: 32px 24px;
            text-align: center;
        }
        .brand-container {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
        }
        .logo {
            height: 32px;
            width: auto;
            display: block;
        }
        .brand-name {
            color: #ffffff;
            font-size: 24px;
            font-weight: 700;
            margin: 0;
            line-height: 1;
            letter-spacing: -0.02em;
        }
        .content {
            padding: 40px 32px;
            background-color: #ffffff;
            color: #334155;
            font-size: 16px;
        }
        .footer {
            background-color: #f8fafc;
            padding: 32px 24px;
            text-align: center;
            font-size: 13px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
        }
        .footer a {
            color: #4827ec;
            text-decoration: none;
            font-weight: 500;
        }
        .button {
            display: inline-block;
            padding: 14px 28px;
            background-color: #4827ec;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin-top: 24px;
            box-shadow: 0 4px 6px -1px rgba(72, 39, 236, 0.2);
        }
        .social-links {
            margin: 20px 0;
        }
        .social-icon {
            display: inline-block;
            width: 24px;
            height: 24px;
            margin: 0 8px;
            opacity: 0.7;
            transition: opacity 0.2s;
        }
        .social-icon:hover {
            opacity: 1;
        }
    </style>
</head>
<body>
    <div style="padding: 24px;">
        <div class="container">
            <div class="header">
                <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                    <tr>
                        <td align="center">
                            <!-- Using table for better email client compatibility for side-by-side elements -->
                            <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-right: 12px;">
                                        <img src="https://buildstax.in/logo/favacon.png" alt="Buildstax" class="logo" style="height: 32px; display: block;">
                                    </td>
                                    <td>
                                        <span class="brand-name">Buildstax</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="content">
                ${content}
            </div>
            <div class="footer">
                <p style="margin-bottom: 16px;">Connect with us:</p>
                <div class="social-links">
                    <a href="https://www.facebook.com/share/1AdwJ3ZzTT/" target="_blank">
                        <img src="https://cdn-icons-png.flaticon.com/512/5968/5968764.png" alt="Facebook" class="social-icon">
                    </a>
                    <a href="https://youtube.com/@buildstaxofficial?si=zxYscNl8HkDw8DCj" target="_blank">
                        <img src="https://cdn-icons-png.flaticon.com/512/1384/1384060.png" alt="YouTube" class="social-icon">
                    </a>
                    <a href="https://www.instagram.com/buildstax" target="_blank">
                        <img src="https://cdn-icons-png.flaticon.com/512/3955/3955024.png" alt="Instagram" class="social-icon">
                    </a>
                </div>
                <p>&copy; ${year} Buildstax. All rights reserved.</p>
                <p>
                    <a href="https://buildstax.in">Visit Website</a> &bull; 
                    <a href="https://buildstax.in/#contact">Contact Support</a>
                </p>
                <div style="margin-top: 16px; font-size: 12px; color: #64748b;">
                    <p style="margin: 4px 0;">35-51-26, abhyanjaneya nagar, teachers colony</p>
                    <p style="margin: 4px 0;">Tanuku-534211, Andhra pradesh, India</p>
                    <p style="margin: 4px 0;">Phone: 9000585936</p>
                </div>
                <p style="margin-top: 24px; font-size: 12px; color: #94a3b8;">
                    This email was sent from an automated system. Please do not reply directly to this email.
                </p>
            </div>
        </div>
    </div>
</body>
</html>
    `;
};

module.exports = getEmailTemplate;
