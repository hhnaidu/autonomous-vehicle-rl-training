# GitHub Deployment Guide

Deploy your Autonomous Vehicle RL Dashboard using GitHub Pages + GitHub Actions for **free, automatic deployments**.

## What This Setup Does

When you push code to GitHub:
1. **GitHub Actions** automatically builds your React app
2. **GitHub Pages** hosts it online for free
3. Your dashboard is accessible worldwide at: `https://hhnaidu.github.io/autonomous-vehicle-rl-training`

## Setup (Already Done!)

✅ GitHub Actions workflow created (`.github/workflows/deploy.yml`)
✅ Package.json configured for GitHub Pages
✅ Automatic deployment on every push enabled

## How to Deploy

### Method 1: Automatic (Easiest) ⭐

Every time you push to `main`, GitHub automatically deploys:

```bash
# Make changes to your code
# Then push to GitHub
git add .
git commit -m "Update dashboard"
git push origin main

# GitHub Actions automatically:
# 1. Builds the React app
# 2. Deploys to GitHub Pages
# 3. Your live URL updates

# Done! Check https://hhnaidu.github.io/autonomous-vehicle-rl-training
```

### Method 2: Manual Deployment

Deploy locally using gh-pages CLI:

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Deploy from client folder
cd rl-dashboard-nextgen/client
npm run deploy

# Your dashboard updates instantly
```

## Accessing Your Deployed Dashboard

### After deployment:
```
https://hhnaidu.github.io/autonomous-vehicle-rl-training
```

### For automatic updates:
The simulator must still run locally:
```bash
cd autonomus/autonomous-rl-vehicle/simulator
./build/AutonomousVehicleSimulator
```

## How to Monitor Deployments

### View GitHub Actions Status

1. Go to: https://github.com/hhnaidu/autonomous-vehicle-rl-training
2. Click: **Actions** tab
3. See all deployments and their status

### View deployment logs:
```bash
# In your local repository
git log --oneline --all
```

## Troubleshooting

### "Deployment failed" error

**Check GitHub Actions:**
1. Go to: https://github.com/hhnaidu/autonomous-vehicle-rl-training/actions
2. Click the failed workflow
3. See error details in logs

**Common fixes:**
```bash
# Ensure all files are committed
git status
git add .
git commit -m "Fix deployment"
git push origin main

# Check Node.js version compatibility
node --version  # Should be 18+

# Clear node_modules and reinstall
cd rl-dashboard-nextgen/client
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Changes not showing on deployed site

**Clear browser cache:**
- Open DevTools (F12)
- Right-click refresh button → "Empty cache and hard refresh"

**Or hard refresh:**
- Windows/Linux: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`

### Cannot access GitHub Pages

1. Verify repository is public: https://github.com/hhnaidu/autonomous-vehicle-rl-training/settings
2. Check GitHub Pages is enabled:
   - Settings → Pages → Source: "Deploy from a branch"
   - Branch: "gh-pages"

## File Structure for Deployment

```
/home/harsh/project-1/
├── .github/
│   └── workflows/
│       └── deploy.yml                    (GitHub Actions workflow)
└── rl-dashboard-nextgen/
    └── client/
        ├── package.json                   (has homepage & deploy scripts)
        ├── public/
        │   └── index.html
        ├── src/
        │   └── App.js
        └── build/                         (generated on deploy)
            └── [deployed files]
```

## Environment Variables

For live data updates, keep simulator running:

```bash
# Terminal 1: Run simulator locally
cd autonomus/autonomous-rl-vehicle/simulator
./build/AutonomousVehicleSimulator

# Terminal 2: Push changes (triggers deployment)
git push origin main

# Your deployed dashboard now shows live data!
```

## Advanced: Custom Domain (Optional)

If you have a custom domain:

1. **Update GitHub Pages:**
   - Settings → Pages → Custom domain
   - Enter your domain: `yourdomain.com`

2. **Update package.json:**
   ```json
   "homepage": "https://yourdomain.com"
   ```

3. **Add CNAME file:**
   ```bash
   echo "yourdomain.com" > public/CNAME
   git add public/CNAME
   git commit -m "Add custom domain"
   git push origin main
   ```

## Performance Tips

- **Build size**: Recharts is large, consider replacing with lightweight alternative if needed
- **Caching**: GitHub Pages caches aggressively, use hard refresh if updates slow
- **API calls**: Backend (simulator state) must be accessible from `https://` URLs
- **CORS**: May need to enable CORS if backend is on different domain

## Making Changes

### To update your dashboard:

```bash
# 1. Make changes to React code
nano rl-dashboard-nextgen/client/src/App.js

# 2. Test locally
cd rl-dashboard-nextgen/client
npm start
# Visit http://localhost:3000

# 3. Commit and push
git add .
git commit -m "Improved dashboard styling"
git push origin main

# 4. GitHub automatically deploys!
# Changes live in 1-2 minutes
```

## Comparing Deployment Options

| Method | Cost | Speed | Effort | Best For |
|--------|------|-------|--------|----------|
| **GitHub Pages** | FREE | 1-2 min | ⭐ Easy | Frontend only |
| **Railway** | FREE | 2 min | ⭐ Easy | Full stack |
| **DigitalOcean** | $5/mo | 5 min | ⭐⭐ Moderate | Full control |
| **Vercel** | FREE | 1 min | ⭐ Easy | React optimized |

## Summary

✅ **Your GitHub deployment is ready!**

- **Frontend**: Deployed to GitHub Pages
- **Simulator**: Runs locally on your machine
- **Backend**: Can run on Railway or locally
- **Automatic**: Every push triggers new deployment
- **Free**: No cost, no limits

### Next Steps:

1. Make a change to your code
2. Push to GitHub: `git push origin main`
3. Watch it deploy automatically (check Actions tab)
4. Visit: https://hhnaidu.github.io/autonomous-vehicle-rl-training
5. Share the link!

### Useful Links:

- **Your Repository**: https://github.com/hhnaidu/autonomous-vehicle-rl-training
- **GitHub Pages Docs**: https://pages.github.com
- **GitHub Actions Docs**: https://docs.github.com/en/actions
- **Live Dashboard**: https://hhnaidu.github.io/autonomous-vehicle-rl-training (after first deployment)

---

**Questions?** Check the GitHub Actions logs or open an issue on GitHub!
