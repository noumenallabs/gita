# Security principles

Points marked (assumed) were inferred from the code and need the owner to confirm them.

**Protect:** favourites, reading progress and personal reflections, on the device and in the API; store signing credentials, and the accuracy of the published text.

**Boundaries**

- Favourites and preferences are stored on the device. Bookmarks, progress, streaks and reflections also go to the app's API, under a user ID the app creates.
- The API must decide who may read or change a record. The app cannot enforce that.
- Anything named `EXPO_PUBLIC_*` ships inside the app and is public. Never put a secret there.
- Responses from the API are untrusted. Validate them before showing or saving them.

**Realistic threats:** secrets committed to this public repository or bundled into the app, a tampered dependency reaching a store build, and altered scripture data.

**Out of scope:** a person with full access to the unlocked phone. (assumed)

**Needs the owner's approval:** store builds and submissions, over-the-air updates, new permissions or analytics, and changes to verse data.
