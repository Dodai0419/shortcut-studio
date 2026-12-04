const HEIGHT = 1920;
const WIDTH = 1080;
const TITLE_RECLAIM = 120;
const CAPTION_GAP = 56;
const PANEL_CAPTION_LIMIT = 1330;
const captionPositions = {upper:.28,center:.54,lower:.75};

export const portraitPresets = {
  lecture: {name:"강의·교육",layout:"panel",color:"#101513",accent:"#a6f36c",top:518,height:842},
  review: {name:"제품·리뷰",layout:"blur",color:"#101922",accent:"#8bddfa",top:536,height:824},
  sports: {name:"스포츠",layout:"panel",color:"#081c39",accent:"#ffd548",top:518,height:842},
  creator: {name:"크리에이터",layout:"fill",color:"#091310",accent:"#58e3d2"},
  interview: {name:"인터뷰",layout:"fill",color:"#171212",accent:"#ffd0ab"},
  gaming: {name:"게임·콘텐츠",layout:"panel",color:"#151023",accent:"#bba1ff",top:518,height:842},
  brand: {name:"브랜드",layout:"blur",color:"#1a1219",accent:"#ff9f84",top:526,height:834},
};

export function portraitPanel(preset, {showTitle = true, sourceAspect = 16 / 9} = {}) {
  if (preset.layout === "fill") return {top:0,bottom:1,contentBottom:1};
  const reclaim = showTitle ? 0 : TITLE_RECLAIM;
  const top = preset.top - reclaim;
  const bottom = preset.top + preset.height;
  const aspect = Number.isFinite(sourceAspect) && sourceAspect > 0 ? sourceAspect : 16 / 9;
  // The contained source is horizontally centered and aligned to the top of the panel.
  const contentBottom = Math.min(bottom,top + WIDTH / aspect);
  return {top:top / HEIGHT,bottom:bottom / HEIGHT,contentBottom:contentBottom / HEIGHT};
}

export function captionAnchor(position, preset, options) {
  if (Object.hasOwn(captionPositions,position)) return captionPositions[position];
  if (preset.layout === "fill") return 1240 / HEIGHT;
  return Math.min(PANEL_CAPTION_LIMIT / HEIGHT, portraitPanel(preset,options).contentBottom + CAPTION_GAP / HEIGHT);
}
