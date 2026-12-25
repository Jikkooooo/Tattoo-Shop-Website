# Toxz Tattoo & Body Piercing

Website built for **Toxz Tattoo & Body Piercing** (Guadalupe Commercial Complex, EDSA-Guadalupe, Makati City).

**Live Site:** https://tattooshop-ddec9.firebaseapp.com/

## Screenshots

### Home
![Home Page](screenshots/home.jpg)

## About This Project

This started as a project for our university (College of Information and Sciences), where we had to build a working website for a real business. We started working on it in May 2024 and finished the working locally run version in June 2024 using PHP, HTML/CSS, MySQL, and XAMPP.

In December 2026, I revisited the project and migrated everything to plain JavaScript and Firebase (Auth, Firestore, and Hosting).

## What's Inside

- Home, About, FAQ, Consultation, Tattoo Gallery, and Piercing Gallery pages
- User registration, login, password reset, and profile editing
- Online appointment booking for tattoos, piercings, and consultations (with optional reference photo upload)
- Admin dashboard to approve or reject bookings, manage users, and upload new gallery photos

## Running It Locally

1. Copy `js/firebase-config.example.js` to `js/firebase-config.js` and add your Firebase web config.
2. Make sure **Email/Password Auth** and **Firestore** are enabled in your Firebase project.
3. Deploy the Firestore rules and indexes once:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
4. Start a local server:
   ```bash
   firebase emulators:start --only hosting
   ```
   *(or `npx serve .`)*

To make an Admin account, register normally on `registration.html`, then go to Firestore (`users` collection) and change your account's `role` from `"User"` to `"Admin"`.

## Deploying

```bash
firebase deploy --only hosting
```
