const fs = require('node:fs');
const path = require('node:path');
const { AndroidConfig, IOSConfig, withFinalizedMod } = require('expo/config-plugins');

/**
 * "made by hellotinkers" at the foot of the splash, which expo-splash-screen has
 * no option for. The picture is 200 x 80 points, the size Android gives a
 * branding image, with the logo centred in it.
 *
 * - iOS: a second image in the launch storyboard, pinned to the bottom.
 * - Android 12 and later: the system splash's branding image. Older versions
 *   have no place for one and show the splash without it.
 *
 * It runs once every other mod has written its files, because expo-splash-screen
 * rebuilds the storyboard and the splash style from nothing.
 *
 * RiceCal, Money2Time and Kete share this file and the drawings in
 * `assets/studio`: change one and change the others.
 */
const NAME = 'MadeBy';
const DRAWABLE = 'splashscreen_made_by';
const WIDTH = 200;
const HEIGHT = 80;
/** From the bottom edge: clear of the home indicator. */
const BOTTOM = 42;

/** Puts `text` before the last `mark`, or says which file is not as expected. */
function insertBefore(contents, mark, text, file) {
  const at = contents.lastIndexOf(mark);
  if (at === -1) throw new Error(`withMadeBy: no ${mark} in ${file}.`);
  return contents.slice(0, at) + text + contents.slice(at);
}

function addToStoryboard(file) {
  // Without --clean, expo-splash-screen keeps the picture of the last run but drops its
  // constraints and its size, so all of it is taken out and put in again.
  let xml = fs
    .readFileSync(file, 'utf8')
    .replace(/\s*<imageView [^>]*\bid="MadeBy"[\s\S]*?<\/imageView>/g, '')
    .replace(/\s*<constraint [^>]*\bid="MadeBy-\w"[^>]*\/>/g, '')
    .replace(/\s*<image [^>]*\bname="MadeBy"[^>]*\/>/g, '');
  const view = /<view [^>]*id="([^"]+)"/.exec(xml)?.[1];
  if (!view) throw new Error(`withMadeBy: no view in ${file}.`);
  const constraints = [
    `firstItem="${NAME}" firstAttribute="centerX" secondItem="${view}" secondAttribute="centerX" id="${NAME}-x"`,
    `firstItem="${view}" firstAttribute="bottom" secondItem="${NAME}" secondAttribute="bottom" constant="${BOTTOM}" id="${NAME}-y"`,
    `firstItem="${NAME}" firstAttribute="width" constant="${WIDTH}" id="${NAME}-w"`,
    `firstItem="${NAME}" firstAttribute="height" constant="${HEIGHT}" id="${NAME}-h"`,
  ];
  xml = insertBefore(
    xml,
    '</subviews>',
    `<imageView id="${NAME}" userLabel="${NAME}" image="${NAME}" contentMode="scaleAspectFit" clipsSubviews="YES" userInteractionEnabled="NO" translatesAutoresizingMaskIntoConstraints="NO"><rect key="frame" x="0" y="0" width="${WIDTH}" height="${HEIGHT}"/></imageView>`,
    file,
  );
  xml = insertBefore(
    xml,
    '</constraints>',
    constraints.map((c) => `<constraint ${c}/>`).join(''),
    file,
  );
  xml = insertBefore(
    xml,
    '</resources>',
    `<image name="${NAME}" width="${WIDTH}" height="${HEIGHT}"/>`,
    file,
  );
  fs.writeFileSync(file, xml);
}

function writeImageSet(folder, light, dark) {
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(light, path.join(folder, 'light.png'));
  const images = [{ idiom: 'universal', filename: 'light.png' }];
  if (dark) {
    fs.copyFileSync(dark, path.join(folder, 'dark.png'));
    images.push({
      idiom: 'universal',
      filename: 'dark.png',
      appearances: [{ appearance: 'luminosity', value: 'dark' }],
    });
  }
  const contents = { images, info: { version: 1, author: 'expo' } };
  fs.writeFileSync(path.join(folder, 'Contents.json'), JSON.stringify(contents, null, 2));
}

function addToSplashStyle(file) {
  const xml = fs.readFileSync(file, 'utf8');
  if (xml.includes(DRAWABLE)) return;
  const style = /<style name="Theme\.App\.SplashScreen"[^>]*>[\s\S]*?(?=<\/style>)/;
  if (!style.test(xml)) throw new Error(`withMadeBy: no splash style in ${file}.`);
  const item = `<item name="android:windowSplashScreenBrandingImage">@drawable/${DRAWABLE}</item>`;
  fs.writeFileSync(
    file,
    xml.replace(style, (found) => `${found}  ${item}\n  `),
  );
}

module.exports = function withMadeBy(config, { image, darkImage }) {
  const next = withFinalizedMod(config, [
    'ios',
    (cfg) => {
      const { projectRoot } = cfg.modRequest;
      const source = IOSConfig.Paths.getSourceRoot(projectRoot);
      writeImageSet(
        path.join(source, 'Images.xcassets', `${NAME}.imageset`),
        path.join(projectRoot, image),
        darkImage && path.join(projectRoot, darkImage),
      );
      addToStoryboard(path.join(source, 'SplashScreen.storyboard'));
      return cfg;
    },
  ]);
  return withFinalizedMod(next, [
    'android',
    async (cfg) => {
      const { projectRoot } = cfg.modRequest;
      const res = await AndroidConfig.Paths.getResourceFolderAsync(projectRoot);
      // Drawn at four times its size, which is what xxxhdpi means.
      const put = (folder, from) => {
        fs.mkdirSync(path.join(res, folder), { recursive: true });
        fs.copyFileSync(path.join(projectRoot, from), path.join(res, folder, `${DRAWABLE}.png`));
      };
      put('drawable-xxxhdpi', image);
      if (darkImage) put('drawable-night-xxxhdpi', darkImage);
      addToSplashStyle(path.join(res, 'values', 'styles.xml'));
      return cfg;
    },
  ]);
};
