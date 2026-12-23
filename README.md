# GBS LAB
Korean-language interactive filmmaking training studio. Static hosting, no runtime APIs/accounts/CDNs/telemetry. Open the index.html through static hosting (or directly from the supplied source folder). Media uploads use local object URLs; learning progress is stored locally.

- Camera / lens / framing: shared 3D previsualization set with real geometric mannequin, independent external perspective or top view, animated camera path and optical frustum, synchronized camera-view output. Camera views are educational simulated renders, not actual recorded footage.
- Other modules: original/source versus applied effect or motion/audio analysis. Photo mode uses flat image transformations only; it is not arbitrary viewpoint synthesis or physical relighting. Supplied photo example is AI-generated.
- Select a technique to play immediately, change the controls, scrub the timeline, and open the AI prompt builder for English text-to-video/image-to-video directions. Camera endpoints are calculated from simulator settings. It does not generate a video or send user content to an external API.
- Desktop layout pairs the two monitors and exposes the presets, transport, controls and concise explanation; mobile stacks panels. Optional long prompt details are collapsed by default.

V4: 119 practice cards, covering the 59 ONMARK reference categories with independently authored content. Smooth shaded depth-buffered software rasterization runs without WebGL. Product and human subjects, camera metadata, sensor/ratio, camera parameter dragging, guide overlays, storyboard capture, and shareable numeric settings links. Actual rendering remains a simplified educational preview, not a real recording or professional physical lighting/optical simulation. The UI groups production tasks and places advanced controls behind a disclosure.

Default subject is a smoothly shaded full-body atelier mannequin with a simplified carved facial profile; the product studio subject remains an optional switch. Both use actual 3D geometry.

## Mannequin geometry / license

The anatomical head, eyes, hands, and fitted body silhouette are adapted from MakeHuman base.obj (CC0 1.0), modified and reduced for this real-time renderer. Pose, material and scene are custom. Source: https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj ; asset license: https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md.

## Garment credits

- Buttoned shirt: [Elvs Male shirt untucked bd1](https://files.makehumancommunity.org/sites/default/files/clothes/2512/2138248340/mens_shirt_untuck_elvbhp1f.obj), Elvaerwyn, CC-BY (source metadata and OBJ header specify CC-BY; no version specified). Fitted to neutral base, posed, simplified, recolored white and altered drape/button detailing. License family: https://creativecommons.org/licenses/by/4.0/ (reference only; source does not specify a version).
- Wool pants: [Wool Pants](https://files.makehumancommunity.org/sites/default/files/clothes/1968/545215798/pants_wool.obj), Margaret Toigo (MRT), CC0 1.0. Fitted, posed, simplified and recolored charcoal.
- [MakeHuman community asset metadata](https://files.makehumancommunity.org/sites/default/files/assets.json) (entries 1800 and 1194).

## Subject options (v8)
The default subject is an original flat-shaded low-poly adult character, with a blue T-shirt, charcoal trousers, white sneakers, and polygonal hair/face. The faceless articulated white mannequin and separate dressed anatomical figure are optional. All options are three-dimensional and use the same camera pose for observer and camera renders.
