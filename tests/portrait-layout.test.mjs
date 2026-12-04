import assert from "node:assert/strict";
import test from "node:test";
import {captionAnchor, portraitPanel, portraitPresets} from "../dist/portrait-layout.mjs";

test("automatic panel captions follow the bottom of the contained video", () => {
  for (const preset of Object.values(portraitPresets).filter(item => item.layout !== "fill")) {
    for (const showTitle of [true,false]) {
      const options = {showTitle,sourceAspect:16 / 9};
      const {top,bottom,contentBottom} = portraitPanel(preset,options);
      assert.ok(top < contentBottom && contentBottom < bottom);
      assert.ok(Math.abs(captionAnchor("auto",preset,options) - contentBottom - 56 / 1920) < 1e-10);
    }
    const titled = captionAnchor("auto",preset);
    const untitled = captionAnchor("auto",preset,{showTitle:false});
    assert.ok(Math.abs(titled - untitled - 120 / 1920) < 1e-10);
    assert.equal(captionAnchor("auto",preset,{sourceAspect:9 / 16}),1330 / 1920);
  }
});

test("fill and manual placements use fixed frame anchors", () => {
  for (const preset of Object.values(portraitPresets)) {
    for (const [position,expected] of Object.entries({upper:.28,center:.54,lower:.75})) {
      assert.equal(captionAnchor(position,preset,{showTitle:false,sourceAspect:9 / 16}),expected);
    }
  }
  for (const preset of [portraitPresets.creator,portraitPresets.interview]) {
    assert.equal(captionAnchor("auto",preset),1240 / 1920);
    assert.equal(captionAnchor("auto",preset,{showTitle:false,sourceAspect:9 / 16}),1240 / 1920);
  }
});
