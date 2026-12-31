# Deploying TNV Resume to Vercel

TNV Resume is engineered as a static/client-first Next.js application with **zero required databases, zero required environment variables, zero API keys, and zero Docker setup**.

## Step-by-Step Deployment

### 1. Push Repository to GitHub
```powershell
git init
git add .
git commit -m "feat: complete TNV Resume privacy-first CV builder"
git branch -M main
git remote add origin [https://github.com/tanvireven/tnv-resume.git](https://github.com/tanvireven/tnv-resume.git)
git push -u origin main