# Daily .NET Developer Job Alerts (100% Free via GitHub Actions)

Automatically searches for fresh **.NET / C# / ASP.NET Core / .NET MAUI** developer jobs twice daily at **9:00 AM IST** and **6:00 PM IST** with **zero server cost** and **zero subscription required**.

## How Notifications Work (100% Free)
1. **Built-in GitHub Alerts (Zero setup):** Every run opens a GitHub Issue with the day's jobs. Watch your own repository (or install the free **GitHub Mobile** app) to get instant email + phone push notifications.
2. **Optional Telegram Instant Alerts:** Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` under **Settings → Secrets and variables → Actions** to also receive daily pings on Telegram.

## 3-Step Setup
1. Create a new **public** GitHub repository named `dotnet-job-alerts` under `github.com/Bharathi-DotNet` (public repos get **unlimited free** GitHub Actions minutes).
2. Push this folder to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Add daily .NET job alerts workflow"
   git branch -M main
   git remote add origin https://github.com/Bharathi-DotNet/dotnet-job-alerts.git
   git push -u origin main
   ```
3. Go to the **Actions** tab on GitHub → click **Daily .NET Developer Job Alerts** → click **Run workflow** to test it right away!
