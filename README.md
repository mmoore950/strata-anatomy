# Strata anatomy atlas for iOS

Explore a 3D anatomy model, browse MRI slices, manipulate tissue cutaways and follow guided lessons. This educational atlas uses simplified anatomy. It is unsuitable for diagnosis or treatment. Regional MRI estimates and cross-model links do not establish patient-specific registration.

This source snapshot corresponds to Strata 1.0 revision **90868c132c3294f8**. It includes the viewer, unsigned iOS project, adapted meshes, labels, sections, imaging data, icons, and required notices. You can inspect, build and reuse the files directly without an Apple account or an installed copy of the app. See [licensing](LICENSE.md), [credits and modifications](SOURCES.md) and the [downloadable source tree](https://github.com/mmoore950/strata-anatomy/archive/refs/heads/main.zip).

Courtesy of the U.S. National Library of Medicine. These historical MRI adaptations do not reflect the most current or accurate data available from NLM. No endorsement by NLM is implied.

## Open the iOS project

From the repository root, use Python 3.10 or later. Supply your own bundle identifier.

```sh
python3 configure.py --bundle-id org.yourdomain.anatomy --version 1.0 --build 1
open configured/ios/App/App.xcodeproj
```

The script verifies the 110 template files and writes a fresh copy. Open it in Xcode and allow Swift Package Manager to resolve Capacitor. Select a simulator. For a physical device, use your own development team and provisioning. The template includes no credentials. Move an existing configured directory aside before running the script again.

## Rebuild the viewer

Use Node.js 26 and npm. From the repository root run

```sh
cd viewer
npm ci --ignore-scripts
npm run verify
```

This compiles the iOS JavaScript and CSS and checks them and the font against the release hashes. It also checks all 89 packaged web files. The authoritative mobile HTML shell, notices and data are in [public](template/ios/App/App/public/). The Vite input HTML is a development entry point. Keep the mobile shell when incorporating a changed bundle. Copy the new JS and CSS into the configured project's public/assets and update their filenames in its index.html.

## Data access

Use the unencrypted files directly from [the app data directory](template/ios/App/App/public/). The catalog supplies structure IDs, system names, offsets and bounds. See [geometry-codec.js](viewer/geometry-codec.js), [mobile.js](viewer/mobile.js), [sections.js](viewer/sections.js) and [the brain detail index](viewer/detail-map.json) for loading and decoding. The project supplies the adapted assets themselves. No raw donor files, segmentation software or training weights are required. The regional MRI detail files are present but this revision uses the standard regional resolution. Brain MRI has a separate 1 mm reference.

The [web file manifest](web-manifest.json) covers the mobile payload. [SHA256.json](SHA256.json) covers all paths relative to template. The files are pinned for reproducibility and you are free to change them under the applicable licenses.
