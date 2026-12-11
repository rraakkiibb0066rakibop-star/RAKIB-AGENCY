PR.SOCIAL WORKER WEBSITE — সহজ নির্দেশনা

এই ZIP-এ ওয়েবসাইটের সম্পূর্ণ সোর্স কোড আছে। এটি মোবাইল-ফ্রেন্ডলি ওয়েবসাইট।

যা আছে:
1. Dashboard Login
2. PR.SOCIAL API Health ও Services
3. Instagram/TikTok account link
4. Linked accounts দেখা
5. Orders নেওয়া
6. কাজ নিজে সম্পন্ন করার পর Report পাঠানো

গুরুত্বপূর্ণ:
- ওয়েবসাইট Instagram-এ নিজে Like/Follow করে না। কাজটি অনুমোদিতভাবে সম্পন্ন করার পরেই Report বাটন চাপবেন।
- Instagram password, OTP বা session cookie কখনো ওয়েবসাইটে দেবেন না।
- PR.SOCIAL API Key শুধু সার্ভারের Environment Variables-এ থাকবে। index.html বা GitHub-এ কখনো দেবেন না।
- Order নিলে API-এর নির্ধারিত সময়ের মধ্যে সম্পন্ন/Report করতে হয়; ডকুমেন্টেশন অনুযায়ী assignment TTL 600 seconds (10 minutes)।
- Instagram Like/Follow report PR.SOCIAL যাচাই করে; যাচাই না হলে পেমেন্ট নাও হতে পারে।

Render-এ প্রকাশ:
1. ZIP Extract করুন।
2. GitHub-এ নতুন Repository খুলুন (Public বা Private; Private ভালো)।
3. ZIP-এর ভিতরের ফাইলগুলো Repository-এর মূল জায়গায় Upload করুন। public ফোল্ডারসহ রাখুন।
4. Render.com-এ লগইন করে New + → Web Service চাপুন।
5. GitHub Repository connect করুন।
6. Runtime Node, Build Command: npm install, Start Command: npm start দিন।
7. Environment Variables-এ তিনটি মান দিন:
   PR_SOCIAL_API_KEY = আপনার নতুন Worker API Key
   DASHBOARD_PASSWORD = আপনার নিজের শক্তিশালী Dashboard Password
   SESSION_SECRET = লম্বা এলোমেলো গোপন লেখা
8. Deploy চাপুন। Deploy শেষ হলে Render ওয়েবসাইটের URL খুলুন।
9. Dashboard Password দিয়ে লগইন করুন।

নিরাপত্তা:
- API Key কাউকে পাঠাবেন না।
- .env ফাইল বা API Key GitHub-এ Upload করবেন না।
- Render-এর Environment Variables-এ Key রাখবেন।
- Dashboard Password অন্য কাউকে দেবেন না।

লোকাল টেস্ট (কম্পিউটার থাকলে):
npm install
.env.example কপি করে .env বানান এবং মান বসান
npm start
তারপর http://localhost:3000 খুলুন
