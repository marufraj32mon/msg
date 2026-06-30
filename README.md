# Facebook Multi-Page Inbox Dashboard

Eta apnar 5 (ba je kono shongkha) Facebook Page-er Messenger inbox ek jaygay niye ashar jonno banano dashboard.

## Ki ki ache

- **/** → Main inbox (sob page-er message ekshathe, click korle reply o korte parben)
- **/settings** → Page add/remove korar UI (Page ID, Name, Access Token)
- **/api/webhook** → Facebook theke message receive korar endpoint
- **/api/send** → Reply pathanor endpoint
- **/api/pages** → Page list manage
- **/api/messages** → Conversation o thread fetch

---

## ধাপ ১: MongoDB Atlas Setup (Free Database)

1. [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas/register) e giye free account khulun.
2. Notun ekta **Free Cluster (M0)** create korun.
3. **Database Access** e giye ekta user banan (username + password mone rakhun).
4. **Network Access** e giye **"Allow access from anywhere"** (0.0.0.0/0) add korun (Vercel-er jonno lagbe).
5. **Connect** → **Drivers** theke connection string copy korun, jemon:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   Eta `MONGODB_URI` hisebe lagbe.

---

## ধাপ ২: Meta App Setup (Facebook Developer)

1. [developers.facebook.com](https://developers.facebook.com) e giye **My Apps → Create App** korun (Type: Business).
2. App Dashboard e **"Add Product"** theke **Messenger** add korun.
3. Apnar **App ID** ar **App Secret** note kore rakhun (App Settings → Basic).
4. Messenger settings e **"Access Tokens"** section e giye, protita 5 Page select kore **Page Access Token generate** korun. Protita token copy kore rakhun.
5. Permissions request korte hobe (App Review-e jete pare): `pages_messaging`, `pages_show_list`

---

## ধাপ ৩: Code Deploy Kora (Vercel)

1. Ei pura folder ekta **GitHub repository**-te push korun:
   ```bash
   cd fb-inbox-dashboard
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <apnar-github-repo-url>
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) e login korun → **"Add New Project"** → GitHub repo select korun → Import.
3. Deploy korar age **Environment Variables** add korun:
   - `MONGODB_URI` = (Step 1 theke paowa connection string)
   - `WEBHOOK_VERIFY_TOKEN` = (apni nijei ekta random string banan, e.g. `myapp_secret_2026`)
4. **Deploy** click korun. Kichukkhon por apni ekta live URL pabe, jemon:
   ```
   https://fb-inbox-dashboard.vercel.app
   ```

---

## ধাপ ৪: Webhook Connect Kora (Facebook-er Shathe)

1. Meta App Dashboard → Messenger → Settings → **Webhooks** → **"Add Callback URL"**
2. Callback URL: `https://fb-inbox-dashboard.vercel.app/api/webhook`
3. Verify Token: ja Step 3-e `WEBHOOK_VERIFY_TOKEN` e diyechilen, shei same string
4. Verify and Save korun.
5. Subscription Fields-e tick korun: `messages`, `messaging_postbacks`
6. Niche protita 5 Page-er pashe **"Subscribe"** click korun.

---

## ধাপ ৫: Dashboard e Page Add Kora

1. Apnar live URL-e `/settings` e jan (e.g. `https://fb-inbox-dashboard.vercel.app/settings`)
2. Protita Page-er **Page ID**, **Page Name**, ar **Page Access Token** (Step 2 theke) add korun.
3. Sob 5 ta page add hoye gele, `/` (home) e fire jan.
4. Ekhon kono customer kono ekta Page-e message korle, eta automatically apnar dashboard-e show korbe — sob page-er message ek jaygay!

---

## Testing

- Apnar nijer ekta Facebook account diye, je kono ekta connected page-e ekta test message pathan.
- Few seconds er moddhe dashboard-e (8 second auto-refresh) message ta show korbe.
- Click kore reply likhle, shei reply customer-er Messenger-e direct chole jabe.

---

## Note / Security

- Page Access Token gulo MongoDB-te store hocche — eta sensitive data, tai database access shudhu apnar moddhe rakhun.
- `WEBHOOK_VERIFY_TOKEN` kauke share korben na.
- Production-er jonno valo hoy jodi `/settings` page-e ekta simple password protection add kora hoy (etao banai dite pari, bolle janaben).
