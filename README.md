# ReactReading

A beginner-friendly React Native app for tracking books you are reading and books you have finished.

## Starter Structure

```text
ReactReading/
  App.js
  app.json
  babel.config.js
  package.json
  src/
    components/
    constants/
    data/
    navigation/
    screens/
    utils/
```

## Main Ideas

- `screens/`: full app pages, such as home, add book, and book details.
- `components/`: reusable UI pieces, such as a book card.
- `data/`: temporary sample data before adding storage.
- `constants/`: shared values like colors.
- `utils/`: small helper functions.
- `navigation/`: future home for screen navigation setup.

## Suggested Next Steps

1. Run `npm install` to install Expo and React Native.
2. Run `npm start` to start the Expo development server.
3. Open the app with Expo Go.
4. Add buttons to switch between the placeholder screens.
5. Learn React Navigation when you are ready for real navigation.
6. Later, add local storage with AsyncStorage.

## Expo Notes

This project uses a simple Expo setup with `App.js` as the entry point. That keeps the workflow close to React while still letting Expo handle the development server, device preview, and native app tooling.
