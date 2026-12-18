# Broke to Riches

An idle tycoon game for iPhone. The game is a single HTML file (`ios/BrokeToRiches/index.html`). A small SwiftUI app runs it full-screen and offline. That app shows the game's alerts and confirms as native iOS dialogs and keeps a backup of the save in the app's own storage.

It's built the same way as DAXMobile: `ios/project.yml` generates the Xcode project with XcodeGen, and GitHub's macOS runners build it and upload it to TestFlight. You don't need a Mac.

## Updating the game

Replace `ios/BrokeToRiches/index.html` and push to `main`. A new TestFlight build follows, and saves carry over.

## One-time TestFlight setup

1. **Certificates, Identifiers & Profiles → Identifiers → +**: register the App ID `com.nodedynamics.BrokeToRiches`.
2. **App Store Connect → Apps → +**: create an iOS app named *Broke to Riches* with that bundle ID.
3. In this repo, **Settings → Secrets and variables → Actions**, add the same values the DAXMobile repo uses:
   - Variable `DAX_TEAM_ID`: your Team ID
   - Secrets `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (the same App Store Connect API key works)
4. Go to **Actions → iOS → Run workflow**. The build shows up in TestFlight after Apple finishes processing it.

Every push that touches `ios/` runs a simulator compile check. A new build also goes up on the 1st of every month, so the TestFlight install never expires.
