# Field Notes

Field Notes is a beginner-friendly Expo app for photographing and recording interesting places and things you discover nearby. It uses Expo Router, Firebase email/password authentication, Firestore, the phone camera, and GPS. Photos are copied to the phone and their local file URI is saved with the discovery.

## Features

- Register, log in, and log out with Firebase Authentication.
- Create, view, edit, and delete your own discoveries.
- Take a photo and attach the current GPS coordinates.
- See a permission message if camera or location access is denied.
- Keep each user's records separated by their Firebase user ID.

## Firestore data

Discoveries are stored in the `discoveries` collection with `userId`, `title`, `description`, `latitude`, `longitude`, `photoUri`, and `createdAt` fields. Firestore Rules check the authenticated user ID for every read and write. The photo stays on the device, so its URI is only available on that phone.

## GitHub submission

Create a repository on GitHub, then run these commands from this folder:

```bash
git init
git add .
git commit -m "Create Field Notes discovery app"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Keep `.env` private. Only `.env.example` belongs in the repository.
