# LifeLink - Troubleshooting Guide

## 🚨 Common Issues & Solutions

### Issue 1: "new row violates row-level security policy for table 'profiles'"

**Symptom:** Cannot create account, even though verification email is received.

**Cause:** Supabase Row Level Security (RLS) is blocking profile creation during signup.

**Solution:** Run the fix SQL in Supabase (choose ONE method):

#### Method A: Auto-Create Profile (RECOMMENDED) ⭐

1. Go to Supabase Dashboard → SQL Editor
2. Copy and paste this entire SQL:

```sql
-- Fix RLS Policy
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Enable insert for authenticated users during signup"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Auto-create profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NOW(),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

3. Click "Run"
4. Try signing up again

#### Method B: Simple Policy Fix (Quick but less elegant)

1. Go to Supabase Dashboard → SQL Editor
2. Run this:

```sql
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Enable insert for authenticated users during signup"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (true);
```

3. Try signing up again

---

### Issue 2: "Failed to fetch" or Connection Errors

**Symptom:** Can't connect to Supabase, API errors

**Solution:**

1. Check `.env.local` file exists and has correct values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...long-key
```

2. Make sure URL starts with `https://` (not http)
3. Verify you copied the **anon** key, not the **service_role** key
4. Restart development server: Stop (Ctrl+C) and run `npm run dev` again

---

### Issue 3: "Bucket not found" - File Upload Fails

**Symptom:** Cannot upload documents to Health Vault

**Solution:**

1. Go to Supabase Dashboard → Storage
2. Click "New bucket"
3. Name: `medical-documents`
4. **Important:** Check "Public bucket" checkbox
5. Click "Create bucket"
6. Try uploading again

---

### Issue 4: AI Chatbot Not Responding

**Symptom:** Chatbot shows error or doesn't reply

**Solutions:**

**A. Check API Key:**
```env
# In .env.local
NEXT_PUBLIC_GEMINI_API_KEY=AIzaSyD...your-key-here
```

**B. Verify API Key is Active:**
1. Go to https://makersuite.google.com/app/apikey
2. Make sure your key is enabled
3. Check quota hasn't been exceeded

**C. Test API Key:**
Open browser console (F12) and look for errors mentioning "Gemini" or "API"

---

### Issue 5: Voice Commands Not Working

**Symptom:** Microphone button does nothing or shows error

**Solutions:**

**A. Browser Support:**
- Use Chrome or Edge (best support)
- Firefox and Safari have limited support
- Update browser to latest version

**B. Permissions:**
1. Click the microphone button
2. Allow microphone access when prompted
3. Check browser settings → Site settings → Microphone

**C. HTTPS Required:**
- Voice commands work in development (localhost)
- In production, you MUST use HTTPS
- Vercel provides HTTPS by default

---

### Issue 6: "Table does not exist" Errors

**Symptom:** Various database errors about missing tables

**Solution:**

You didn't run the complete SQL schema!

1. Go to Supabase Dashboard → SQL Editor
2. Open `supabase-schema.sql` file in your project
3. Copy the **ENTIRE** file (all 500+ lines)
4. Paste into SQL Editor
5. Click "Run"
6. Wait 10-15 seconds
7. Should see "Success. No rows returned"

---

### Issue 7: "Module not found" or Import Errors

**Symptom:** Application won't start, shows missing module errors

**Solution:**

```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Or on Windows:
rmdir /s node_modules
del package-lock.json

# Reinstall
npm install

# Try again
npm run dev
```

---

### Issue 8: Email Verification Not Working

**Symptom:** Didn't receive verification email

**Solutions:**

**A. Check Spam Folder:**
Look in spam/junk for email from Supabase

**B. Disable Email Confirmation (Development Only):**
1. Supabase Dashboard → Authentication → Settings
2. Scroll to "Email Auth"
3. Turn OFF "Enable email confirmations"
4. Try signing up again

**C. Configure Email Provider (Production):**
1. Supabase → Authentication → Email Templates
2. Set up custom SMTP (optional)
3. Or use Supabase's default (works for testing)

---

### Issue 9: "auth.uid() is null" Errors

**Symptom:** Can't access data even when logged in

**Solution:**

1. Clear browser cookies/cache
2. Log out completely
3. Sign in again
4. If persists, check RLS policies in Supabase:
   - Dashboard → Database → Policies
   - Make sure policies use `auth.uid()` correctly

---

### Issue 10: Slow Performance or Hanging

**Symptom:** Pages load slowly or freeze

**Solutions:**

**A. Check Internet Connection:**
- Supabase requires stable internet
- Test connection speed

**B. Check Supabase Status:**
- Visit https://status.supabase.com
- Check if there are any outages

**C. Clear Browser Cache:**
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Clear cache in browser settings

**D. Optimize Queries (If you modified code):**
- Make sure you're using indexes
- Limit query results with `.limit()`
- Use `.select('specific, columns')` instead of `.select('*')`

---

### Issue 11: Geo-location Not Working

**Symptom:** Can't find donors nearby, location not detected

**Solutions:**

**A. Grant Location Permission:**
1. Browser will ask for location access
2. Click "Allow"
3. Check browser settings → Site settings → Location

**B. HTTPS Required:**
- Geolocation only works on HTTPS (or localhost)
- Deploy to Vercel for production HTTPS

**C. Manual Entry:**
- If location detection fails, enter city/state manually
- Search will still work by city name

---

### Issue 12: QR Code Not Generating

**Symptom:** Share page shows error or blank QR code

**Solution:**

1. Make sure you selected at least one document
2. Check browser console (F12) for errors
3. Verify `qrcode.react` is installed:
```bash
npm install qrcode.react
```
4. Clear cache and try again

---

### Issue 13: Deployment Errors (Vercel/Netlify)

**Symptom:** Build fails when deploying

**Solutions:**

**A. Environment Variables:**
1. In Vercel/Netlify dashboard
2. Add all variables from `.env.local`
3. Don't include quotes around values
4. Redeploy after adding variables

**B. Build Command:**
Make sure build settings are:
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

**C. Node Version:**
Add to `package.json`:
```json
"engines": {
  "node": ">=18.0.0"
}
```

---

### Issue 14: TypeScript Errors

**Symptom:** Red squiggly lines, type errors

**Solutions:**

**A. Install Types:**
```bash
npm install --save-dev @types/node @types/react @types/react-dom
```

**B. Restart TypeScript Server:**
In VS Code: Ctrl+Shift+P → "TypeScript: Restart TS Server"

**C. Check tsconfig.json:**
Make sure it matches the one provided in the project

---

### Issue 15: Styles Not Applying

**Symptom:** Page looks broken, no colors

**Solutions:**

**A. Tailwind Not Compiling:**
1. Check `tailwind.config.ts` exists
2. Check `globals.css` has Tailwind directives:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
3. Restart dev server

**B. Clear Next.js Cache:**
```bash
rm -rf .next
npm run dev
```

---

## 🔍 Debug Checklist

When something isn't working, check these in order:

1. ✅ Browser console (F12) for errors
2. ✅ `.env.local` file has all required variables
3. ✅ Development server is running (`npm run dev`)
4. ✅ Supabase SQL schema was run completely
5. ✅ Storage bucket `medical-documents` exists and is public
6. ✅ Internet connection is stable
7. ✅ Using supported browser (Chrome/Edge recommended)
8. ✅ All dependencies installed (`npm install`)
9. ✅ No TypeScript errors (check terminal)
10. ✅ Supabase project is active (not paused)

---

## 📞 Still Having Issues?

### Check These Resources:

1. **Supabase Logs:**
   - Dashboard → Database → Logs
   - Look for error messages

2. **Browser Console:**
   - Press F12
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Terminal Output:**
   - Look at the terminal where `npm run dev` is running
   - Error messages will appear there

4. **Supabase Documentation:**
   - https://supabase.com/docs
   - Especially Auth and RLS sections

---

## 💡 Prevention Tips

**Before Starting Development:**

1. ✅ Run complete SQL schema
2. ✅ Create storage bucket
3. ✅ Set all environment variables
4. ✅ Test signup flow first
5. ✅ Check browser console regularly
6. ✅ Keep dependencies updated

**During Development:**

1. ✅ Commit code frequently
2. ✅ Test each feature after building
3. ✅ Check RLS policies when adding tables
4. ✅ Use browser dev tools
5. ✅ Monitor Supabase dashboard

**Before Production:**

1. ✅ Test all user flows
2. ✅ Enable email verification
3. ✅ Set up proper error logging
4. ✅ Test on multiple devices
5. ✅ Verify all environment variables
6. ✅ Enable backups (Supabase)

---

## 🎯 Quick Fix Summary

| Issue | Quick Fix |
|-------|-----------|
| RLS Policy Error | Run `auto-create-profile-trigger.sql` |
| Can't Upload Files | Create `medical-documents` bucket (public) |
| Chatbot Error | Check Gemini API key in `.env.local` |
| Voice Not Working | Use Chrome, allow microphone access |
| Missing Tables | Run complete `supabase-schema.sql` |
| Module Errors | Delete `node_modules`, run `npm install` |
| Slow Performance | Clear cache, check internet |
| Build Fails | Add environment variables in Vercel |

---

**Remember:** Most issues are due to incomplete setup. Follow `SETUP_GUIDE.md` carefully!

If you've run the SQL files provided in this directory (`fix-rls-policy.sql` or `auto-create-profile-trigger.sql`), the RLS issue should be completely resolved.

