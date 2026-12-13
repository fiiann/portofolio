---
layout: ../../layouts/post.astro
title: Google sign-in for Flutter with Supabase
description: From OAuth client IDs to a signed-in profile screen.
dateFormatted: June 9, 2024
technical: true
---

![Flutter and Supabase](/assets/images/posts/flutter_supabase.jpg)

I wanted a small example with two screens. Tap a Google button on the first screen and see your name and profile photo on the second.

These are my notes from Flutter 3.16.0. The examples use the package APIs available when I wrote this in 2024. Check your installed package versions before reusing them.

## Create a Flutter project

```bash
flutter create your_project_name
cd your_project_name
flutter pub add supabase_flutter google_sign_in
```


## Connect Supabase and Google

Create a Supabase project and open **Authentication → Providers → Google**. Keep the callback URL handy. You’ll need it when you configure OAuth in Google Cloud.

In the [Google Cloud Console](https://console.cloud.google.com/), set up a project and its OAuth consent screen. Enter your app name, support address, and authorized domains.

Create a web client with the redirect URI from Supabase. For Android, enter your package name and SHA-1 signing certificate fingerprint. For iOS, use the bundle identifier. Register the client IDs in the Supabase Google provider settings. Follow Google’s publishing process when you’re ready to move beyond testing.

## Initialize Supabase

Set up the client in `main.dart` using your project URL and anonymous key.

```dart
await Supabase.initialize(
  url: 'your supabase url',
  anonKey: 'your anon key',
);
```


## Sign in from the login screen

Connect your button to the following function. The Google account picker returns a user, and Supabase exchanges the tokens for a session.

```dart
import 'package:google_sign_in/google_sign_in.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

Future<AuthResponse> _googleSignIn() async {
  const webClientId = 'my-web.apps.googleusercontent.com';
  const iosClientId = 'my-ios.apps.googleusercontent.com';

  final GoogleSignIn googleSignIn = GoogleSignIn(
    clientId: iosClientId,
    serverClientId: webClientId,
  );

  final googleUser = await googleSignIn.signIn();
  if (googleUser == null) throw 'Sign-in cancelled';
  final googleAuth = await googleUser.authentication;
  final accessToken = googleAuth.accessToken;
  final idToken = googleAuth.idToken;

  if (accessToken == null) {
    throw 'No Access Token found.';
  }
  if (idToken == null) {
    throw 'No ID Token found.';
  }

  return Supabase.instance.client.auth.signInWithIdToken(
    provider: Provider.google,
    idToken: idToken,
    accessToken: accessToken,
  );
}
```

## Show the user’s profile

Once sign-in succeeds, open the profile screen and read the user’s name and photo from the session.

```dart
final user = Supabase.instance.client.auth.currentUser;
final profileImageUrl = user?.userMetadata?['avatar_url'];
final fullName = user?.userMetadata?['full_name'];
```

## Sign out

Call the following method from the profile screen’s sign-out button.

```dart
await Supabase.instance.client.auth.signOut();
```



Test the full round trip. Sign in, check the profile, sign out, then cancel the account picker. The last case should leave you on the login screen.
